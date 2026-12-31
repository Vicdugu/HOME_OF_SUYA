import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { logBookingEvent } from "@/lib/booking-analytics";
import { formatCartItemName } from "@/lib/meal-variations";
import { validatePromo } from "@/lib/storefront-promo";
import { storefrontMeals } from "@/lib/storefront-meals";
import { DEFAULT_DELIVERY_SETTINGS } from "@/lib/delivery-settings";
import { getDeliveryFee } from "@/lib/delivery-pricing";
import { deliveryEnabled, minimumOrder, money, priceLine } from "@/lib/storefront-cart";
import type { CartItem } from "@/types";
import { getRequestFingerprint, isRateLimited } from "@/lib/request-guard";
import { generateReference } from "@/lib/utils";
import { parseAvailableDays, TIME_SLOTS, toDateString } from "@/lib/availability";
import {
  buildDayAvailability,
  getSlotRemainingCapacity,
  isBookingWindowOpen,
  parseBookingDateOrNull,
} from "@/lib/booking-availability";

export async function POST(req: NextRequest) {
  const rateLimitKey = getRequestFingerprint(req, "bookings:create");
  if (isRateLimited(rateLimitKey, 8, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many booking attempts. Please wait a moment and try again." }, { status: 429 });
  }

  const body = await req.json().catch(() => null) ?? {};

  const {
    items: requestedItems,
    deliveryType,
    bookingDate,
    timeSlot,
    customerName,
    customerWhatsapp,
    customerEmail,
    customerAddress,
    customerNotes,
    promoCode: promoCodeStr,
  } = body;

  // Basic validation
  if (
    !Array.isArray(requestedItems) || !requestedItems.length ||
    !["PICKUP", "CARDIFF", "POSTAGE"].includes(deliveryType) ||
    (deliveryType !== "PICKUP" && !String(customerAddress ?? "").trim()) ||
    !bookingDate ||
    !timeSlot ||
    !customerName ||
    !customerWhatsapp ||
    !customerEmail
  ) {
    return NextResponse.json(
      { error: "Missing required booking fields" },
      { status: 400 }
    );
  }

  // Validate email format
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(customerEmail).trim())) {
    return NextResponse.json(
      { error: "Invalid email address" },
      { status: 400 }
    );
  }

  if (!TIME_SLOTS.some((slot) => slot.id === timeSlot)) {
    return NextResponse.json({ error: "Selected time slot is invalid" }, { status: 400 });
  }

  const parsedBookingDate = parseBookingDateOrNull(String(bookingDate ?? ""));
  if (!parsedBookingDate || toDateString(parsedBookingDate) !== bookingDate) {
    return NextResponse.json({ error: "Booking date is invalid" }, { status: 400 });
  }

  const settings = await prisma.deliverySettings.findFirst();
  const delivery = settings ?? DEFAULT_DELIVERY_SETTINGS;
  const slots = typeof settings?.timeSlots === "string" ? JSON.parse(settings.timeSlots) : settings?.timeSlots ?? TIME_SLOTS;
  if (settings?.isMaintenanceMode || !deliveryEnabled(deliveryType, delivery) ||
      !Array.isArray(slots) || !slots.some(slot => slot?.id === timeSlot)) {
    return NextResponse.json({ error: "This option is unavailable. Please choose another date or delivery method." }, { status: 409 });
  }
  const availableDays = parseAvailableDays(
    typeof settings?.availableDays === "string" ? JSON.parse(settings.availableDays) : settings?.availableDays
  );
  if (!isBookingWindowOpen(parsedBookingDate, new Date(), availableDays)) {
    return NextResponse.json(
      { error: "This booking date is no longer available. Please choose another date." },
      { status: 409 }
    );
  }

  // Enforce fulfillment rules: Same-day cutoff and postage requirements
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isSameDay = parsedBookingDate.getTime() === today.getTime();

  if (isSameDay && (deliveryType === "PICKUP" || deliveryType === "CARDIFF")) {
    // Same-day pickup/delivery must be ordered by 6:00 PM (18:00)
    const hour = new Date().getHours();
    if (hour >= 18) {
      return NextResponse.json(
        { error: "Same-day pickup/delivery orders close at 6:00 PM. Please select a later date." },
        { status: 409 }
      );
    }
  }

  if (isSameDay && deliveryType === "POSTAGE") {
    // Postage requires 24-hour processing time
    return NextResponse.json(
      { error: "Postal orders require 24-hour processing time. Please select a future date." },
      { status: 409 }
    );
  }

  const blocked = await prisma.blockedDate.findFirst({ where: { date: parsedBookingDate } });
  if (blocked) {
    return NextResponse.json(
      { error: "This date has just been blocked. Please choose another date." },
      { status: 409 }
    );
  }

  const sameDayBookings = await prisma.booking.findMany({
    where: { bookingDate: parsedBookingDate },
    select: {
      bookingDate: true,
      timeSlot: true,
      deliveryType: true,
      status: true,
      paymentStatus: true,
      createdAt: true,
    },
  });

  const dayAvailability = buildDayAvailability(parsedBookingDate, sameDayBookings);
  if (getSlotRemainingCapacity(dayAvailability, timeSlot, deliveryType) <= 0) {
    return NextResponse.json(
      { error: "That time slot has just sold out for the selected delivery option." },
      { status: 409 }
    );
  }

  const menu = await storefrontMeals();
  const items: CartItem[] = [];
  for (const requested of requestedItems) {
    const line = priceLine(menu.find(meal => meal.id === requested?.mealId), requested);
    if (!line || money(line.unitPrice) !== money(requested.unitPrice)) {
      return NextResponse.json({ error: "A menu item has changed. Refresh the menu and review your basket." }, { status: 409 });
    }
    items.push(line);
  }

  const subtotal = money(items.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0));
  if (subtotal < minimumOrder(deliveryType, delivery)) {
    return NextResponse.json({ error: "This order is below the delivery minimum." }, { status: 409 });
  }
  const deliveryFee = getDeliveryFee(deliveryType, subtotal, delivery);
  const promo = promoCodeStr ? await validatePromo(String(promoCodeStr).trim().toUpperCase(), subtotal) : null;
  if (promo && !promo.valid) return NextResponse.json({ error: promo.message }, { status: 409 });
  const discount = promo?.discount ?? 0;
  const total = money(subtotal + deliveryFee - discount);
  if (total <= 0 || subtotal !== body.subtotal || deliveryFee !== body.deliveryFee ||
      discount !== body.discount || total !== body.total) {
    return NextResponse.json({ error: "The total has changed. Refresh and review your order before paying." }, { status: 409 });
  }
  const reference = generateReference();

  const createBooking = prisma.booking.create({
    data: {
      reference,
      customerName,
      whatsapp: customerWhatsapp,
      email: customerEmail || null,
      address: customerAddress || null,
      notes: customerNotes || null,
      deliveryType,
      deliveryFee,
      subtotal,
      discount,
      total,
      bookingDate: parsedBookingDate,
      timeSlot,
      status: "PENDING",
      paymentStatus: "UNPAID",
      promoCodeId: promo?.id ?? null,
      items: {
        create: items.map(item => ({
          mealId: item.mealId,
          mealName: formatCartItemName(item),
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      },
    },
    include: { items: true },
  });

  const booking = promo
    ? (await prisma.$transaction([
        createBooking,
        prisma.promoCode.update({ where: { id: promo.id }, data: { usedCount: { increment: 1 } } }),
      ]))[0]
    : await createBooking;

  await logBookingEvent({
    eventName: "booking_created",
    page: "payment",
    reference: booking.reference,
    metadata: {
      deliveryType,
      timeSlot,
      bookingDate,
      total,
      itemCount: items.length,
    },
  });

  return NextResponse.json({ id: booking.id, reference: booking.reference });
}
