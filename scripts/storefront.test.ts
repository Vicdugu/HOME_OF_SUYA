// Run with node --import tsx --test scripts/storefront.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { selectedLines, priceLine } from "../src/lib/storefront-cart";
import { DEFAULT_DELIVERY_SETTINGS } from "../src/lib/delivery-settings";
import { getDeliveryFee } from "../src/lib/delivery-pricing";
import { toDateString } from "../src/lib/availability";
import type { MealDTO } from "../src/types";

const meal: MealDTO = {
  id: "d", name: "Drinks", description: "", imageUrl: "", price: 0, sortOrder: 1,
  isAvailable: true, allergenInfo: null, stockStatus: "IN_STOCK", spiceLevel: null,
  variationGroups: [{
    id: "drink", name: "Drink", selectionType: "MULTIPLE", sortOrder: 1,
    options: [
      { id: "z", name: "Zobo", price: 4, sortOrder: 1 },
      { id: "k", name: "Kunu", price: 3, sortOrder: 2 },
    ],
  }],
};
const lines = selectedLines(meal, { drink: ["z", "k"] });
const delivery = { ...DEFAULT_DELIVERY_SETTINGS, cardiffFee: 6.5, postageFee: 7, availableDays: [0,1,2,3,4,5,6] };

test("individual variants stay separate and are repriced from the menu", () => {
  assert.equal(lines.length, 2);
  assert.deepEqual(lines.map(line => line.unitPrice), [4, 3]);
  assert.notEqual(lines[0].cartItemId, lines[1].cartItemId);
  assert.deepEqual(priceLine(meal, { ...lines[0], unitPrice: 1 }), lines[0]);
  assert.equal(priceLine(meal, { ...lines[0], quantity: -1 }), null);
  assert.equal(priceLine({ ...meal, isAvailable: false }, lines[0]), null);
  assert.equal(priceLine(meal, { ...lines[0], selections: [] }), null);
  assert.deepEqual(selectedLines(meal, { drink: [] }), []);
  assert.equal(getDeliveryFee("POSTAGE", 25, delivery), 7);
  assert.equal(getDeliveryFee("POSTAGE", 26, delivery), 8);
  assert.equal(getDeliveryFee("PICKUP", 26, delivery), 0);
});

function request(body: unknown) {
  return new NextRequest("https://store.example/api", { method: "POST", body: JSON.stringify(body) });
}

test("booking rejects stale totals and hands the stored total to hosted SumUp", async t => {
  // Stub all persistence and HTTP calls. No database, notification or payment credentials needed.
  let saved: { reference: string; total: number; paymentStatus: string; items: { create: { mealName: string }[] } };
  const consume = t.mock.fn(async () => ({}));
  const update = t.mock.fn(async () => ({}));
  const db = {
    $executeRawUnsafe: async () => 0,
    $queryRawUnsafe: async () => [],
    $transaction: (operations: Promise<unknown>[]) => Promise.all(operations),
    meal: { findMany: async () => [meal] },
    deliverySettings: { findFirst: async () => delivery },
    blockedDate: { findFirst: async () => null },
    booking: {
      findMany: async () => [],
      create: async ({ data }: { data: typeof saved }) => {
        saved = data;
        return { id: "booking", reference: data.reference };
      },
      findUnique: async () => ({ ...saved, id: "booking" }),
      update,
    },
    promoCode: {
      findFirst: async () => ({
        id: "promo", discountType: "PERCENT", discountValue: 10, usedCount: 0, maxUses: 3, minOrder: 5,
      }),
      update: consume,
    },
  };
  const globals = globalThis as typeof globalThis & { prisma?: unknown };
  globals.prisma = db;
  t.after(() => { delete globals.prisma; });
  const { POST: book } = await import("../src/app/api/bookings/route");
  const { POST: pay } = await import("../src/app/api/payments/sumup/route");
  const env = { ...process.env };
  t.after(() => { process.env = env; });
  process.env.SUMUP_API_KEY = "test-only";
  process.env.SUMUP_MERCHANT_CODE = "test-only";
  process.env.NEXT_PUBLIC_APP_URL = "https://store.example";
  let checkout: Record<string, unknown> = {};
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, "https://api.sumup.com/v0.1/checkouts");
    checkout = JSON.parse(String(init.body));
    return Response.json({ id: "checkout", hosted_checkout_url: "https://checkout.example" });
  });

  const day = new Date();
  day.setDate(day.getDate() + 3);
  const payload = {
    items: lines, customerName: "Example", customerWhatsapp: "07700900000",
    customerEmail: "test@example.com", customerAddress: "Example, Cardiff",
    deliveryType: "CARDIFF", deliveryFee: 6.5, timeSlot: "14:00-16:00", bookingDate: toDateString(day),
    subtotal: 7, promoCode: "TEST", discount: 0.7, total: 12.8,
  };
  assert.equal((await book(request({ ...payload, total: 1 }))).status, 409);
  assert.equal((await book(request({ ...payload, deliveryFee: 0, total: 6.3 }))).status, 409);
  assert.equal((await book(request({ ...payload, discount: 5, total: 8.5 }))).status, 409);
  assert.equal(consume.mock.callCount(), 0);
  const booking = await book(request(payload));
  assert.equal(booking.status, 200);
  const { id, reference } = await booking.json();
  assert.match(saved!.items.create[0].mealName, /Zobo/);
  assert.equal(consume.mock.callCount(), 1);
  const payment = await pay(request({ bookingId: id, reference, total: 1 }));
  assert.equal(payment.status, 200);
  assert.equal((await payment.json()).checkoutUrl, "https://checkout.example");
  assert.equal(checkout.amount, 12.8);
  assert.equal(checkout.currency, "GBP");
  assert.equal(checkout.return_url, "https://store.example/api/payments/webhook/sumup");
  assert.equal(checkout.redirect_url, "https://store.example/confirmation/" + reference);
  assert.equal(update.mock.callCount(), 1);
});
