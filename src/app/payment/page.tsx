"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Loader2, Lock } from "lucide-react";
import { BookingStepper } from "@/components/BookingStepper";
import { OrderSummaryCard } from "@/components/OrderSummaryCard";
import { useOrder } from "@/context/OrderContext";
import { trackClientEvent } from "@/lib/client-analytics";
import { formatGBP } from "@/lib/business";

async function post(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new Error(result?.error || "Please try again in a moment.");
  return result;
}

export default function PaymentPage() {
  const router = useRouter();
  const {
    lines, customer, booking, bookingReady, hydrated, loadError, clearOrder,
    deliveryFee, subtotal, discountAmount, promo, total,
  } = useOrder();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Retry a failed SumUp setup against the same pending booking.
  const pending = useRef<{ payload: string; bookingId: string; reference: string } | null>(null);

  useEffect(() => {
    if (!hydrated || loading) return;
    if (!bookingReady) router.replace("/book");
    else if (!customer) router.replace("/checkout");
  }, [hydrated, bookingReady, customer, router, loading]);
  useEffect(() => { trackClientEvent("view_payment_step", "payment"); }, []);

  if (loadError) return <p className="p-12 text-center">Cannot load your order. <a href="/checkout" className="underline">Retry</a></p>;
  if (!customer || !bookingReady) return null;
  const address = booking.deliveryType === "PICKUP" ? "" :
    [customer.addressLine, customer.city, customer.postcode].join(", ");

  async function handlePay() {
    if (loading || !customer) return;
    setLoading(true);
    setError("");
    trackClientEvent("payment_attempt_started", "payment", { method: "sumup" });
    try {
      const payload = {
        items: lines, deliveryType: booking.deliveryType, deliveryFee, subtotal,
        discount: discountAmount, total, promoCode: promo?.code ?? null,
        bookingDate: booking.dateIso, timeSlot: booking.timeSlotId,
        customerName: customer.fullName, customerWhatsapp: customer.whatsapp,
        customerEmail: customer.email, customerAddress: address, customerNotes: customer.notes,
      };
      const key = JSON.stringify(payload);
      if (pending.current?.payload !== key) {
        const result = await post("/api/bookings", payload);
        pending.current = { payload: key, bookingId: result.id, reference: result.reference };
      }
      const { bookingId, reference } = pending.current;
      const payment = await post("/api/payments/sumup", { bookingId, reference });
      if (!payment.checkoutUrl) throw new Error("No checkout link was returned.");
      window.location.assign(payment.checkoutUrl);
      clearOrder();
    } catch (err) {
      trackClientEvent("payment_attempt_failed", "payment", { method: "sumup" });
      setError(err instanceof Error ? err.message : "Payment setup failed. Please retry.");
      setLoading(false);
    }
  }

  return (
    <main className="pb-20">
      <BookingStepper currentStep={4} />
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 lg:grid-cols-2">
        <div className="space-y-5">
          <Link href="/checkout" className="text-sm font-semibold text-[#991627]">← Edit your details</Link>
          <h1 className="text-4xl font-semibold">Review &amp; pay</h1>
          <section className="space-y-2 break-words rounded-3xl border border-[#e5d9c8] bg-white p-6">
            <h2 className="text-xl font-semibold">{customer.fullName}</h2>
            <p>{customer.email}</p>
            <p>{customer.whatsapp}</p>
            {address && <p>{address}</p>}
            {customer.notes && <p>{customer.notes}</p>}
          </section>
          <p className="text-sm leading-relaxed text-[#5c4a3e]">
            Payment secures your slot. You can request a cancellation or a new date from your tracking page.
            For severe allergies, please <Link className="underline" href="/contact">contact us</Link> before paying.
          </p>
          {error && <p role="alert" className="text-[#991627]">{error}</p>}
          <button type="button" onClick={handlePay} disabled={loading || total <= 0}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#b91c2e] px-5 py-4 font-semibold text-white hover:bg-[#991627] disabled:opacity-60">
            {loading ? <Loader2 className="animate-spin" /> : <CreditCard />}
            {loading ? "Redirecting to SumUp…" : "Pay " + formatGBP(total) + " with SumUp"}
          </button>
          <p className="flex items-center gap-2 text-xs text-[#5c4a3e]"><Lock size={14} /> Secure card checkout hosted by SumUp</p>
        </div>
        <OrderSummaryCard showEditLinks={!loading} />
      </div>
    </main>
  );
}
