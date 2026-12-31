"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle, Clock, MapPin, Flame, Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { formatBookingDate, formatTimeSlot } from "@/lib/availability";

interface BookingItem {
  id: string;
  mealName: string;
  quantity: number;
  unitPrice: number;
}

interface Booking {
  id: string;
  reference: string;
  customerName: string;
  whatsapp: string;
  deliveryType: string;
  deliveryFee: number;
  subtotal: number;
  discount: number;
  total: number;
  bookingDate: string;
  timeSlot: string;
  status: string;
  paymentStatus: string;
  items: BookingItem[];
}

const DELIVERY_LABELS: Record<string, string> = {
  PICKUP: "Pickup",
  CARDIFF: "Cardiff Delivery",
  POSTAGE: "UK Postage",
};

export default function ConfirmationPage({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [ref, setRef] = useState<string>("");

  useEffect(() => {
    params.then(({ ref: r }) => setRef(r));
  }, [params]);

  useEffect(() => {
    if (!ref) return;
    const controller = new AbortController();
    let timer: number | undefined;
    async function checkStatus(attempt: number) {
      try {
        const response = await fetch("/api/bookings/" + encodeURIComponent(ref), {
          cache: "no-store", signal: controller.signal,
        });
        if (!response.ok) throw new Error("Booking unavailable");
        const data: Booking = await response.json();
        if (controller.signal.aborted) return;
        setBooking(data);
        if (data.paymentStatus === "UNPAID" && data.status === "PENDING" && attempt < 5) {
          timer = window.setTimeout(() => checkStatus(attempt + 1), 4000);
        }
      } catch {
        if (!attempt && !controller.signal.aborted) setNotFound(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void checkStatus(0);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [ref]);

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-[#faf6f0] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[#915607]" />
      </div>
    );
  }

  if (notFound || !booking) {
    return (
      <div className="min-h-[70vh] bg-[#faf6f0] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-gray-900 font-bold text-xl">Booking not found</p>
        <p className="text-gray-600 text-sm">
          Reference: <span className="font-mono">{ref}</span>
        </p>
        <Link href="/" className="btn-primary px-6 py-3">
          Back to Menu
        </Link>
      </div>
    );
  }

  const isPaid = booking.paymentStatus === "PAID";

  return (
    <main className="min-h-[70vh] bg-[#faf6f0]">
      <div className="max-w-xl mx-auto px-4 py-12 space-y-6">
        {/* ── Status banner ──────────────────────────────── */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            {isPaid ? (
              <CheckCircle size={56} className="text-[#1f7a4c]" />
            ) : (
              <Clock size={56} className="text-[#915607]" />
            )}
          </div>
          <h1 className="text-gray-900 font-black text-2xl md:text-3xl">
            {isPaid ? "Booking Confirmed!" : "Booking Received"}
          </h1>
          <p className="text-[#6d5b4e] text-sm">
            {isPaid
              ? "Your payment has been confirmed. Keep your reference to track this order."
              : "Your booking is awaiting payment confirmation."}
          </p>
          <div className="inline-block bg-white border border-[#e5d9c8] rounded-xl px-5 py-2">
            <p className="text-gray-500 text-xs uppercase tracking-widest">
              Reference
            </p>
            <p className="text-[#915607] font-black text-lg font-mono tracking-wider">
              {booking.reference}
            </p>
          </div>
        </div>

        {/* ── Order details ───────────────────────────────── */}
        <div className="rounded-3xl bg-white border border-[#e5d9c8] p-5 space-y-4">
          <h2 className="text-gray-900 font-bold text-sm flex items-center gap-2">
            <Flame size={15} className="text-[#915607]" />
            Order Details
          </h2>

          {/* Items */}
          <div className="space-y-1.5">
            {booking.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-[#6d5b4e]">
                  {item.mealName}{" "}
                  <span className="text-gray-600">×{item.quantity}</span>
                </span>
                <span className="text-gray-900">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="border-t border-[#e5d9c8] pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6d5b4e]">Subtotal</span>
              <span className="text-gray-900">
                {formatCurrency(booking.subtotal)}
              </span>
            </div>
            {booking.deliveryFee > 0 && (
              <div className="flex justify-between">
                <span className="text-[#6d5b4e]">Delivery</span>
                <span className="text-[#1c1410]">
                  {formatCurrency(booking.deliveryFee)}
                </span>
              </div>
            )}
            {booking.discount > 0 && (
              <div className="flex justify-between">
                <span className="text-[#1f7a4c]">Discount</span>
                <span className="text-[#1f7a4c]">
                  -{formatCurrency(booking.discount)}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-1 border-t border-[#e5d9c8]">
              <span className="text-[#1c1410] font-bold">{isPaid ? "Total paid" : "Order total"}</span>
              <span className="text-[#915607] font-black text-lg">
                {formatCurrency(booking.total)}
              </span>
            </div>
          </div>

          {/* Booking info */}
          <div className="border-t border-[#e5d9c8] pt-3 space-y-1.5 text-xs text-[#6d5b4e]">
            <div className="flex items-center gap-2">
              <Clock size={12} className="text-[#915607] shrink-0" />
              <span>
                {formatBookingDate(booking.bookingDate.slice(0, 10))} —{" "}
                {formatTimeSlot(booking.timeSlot)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={12} className="text-[#915607] shrink-0" />
              <span>{DELIVERY_LABELS[booking.deliveryType] ?? booking.deliveryType}</span>
            </div>
          </div>
        </div>

        {/* ── CTA ─────────────────────────────────────────── */}
        <div className="flex flex-col gap-3">
          <Link href={`/track/${booking.reference}`} className="btn-primary text-center">Track your order</Link>
          <Link href="/" className="text-center font-semibold text-[#991627]">
            Return to Home
          </Link>
          <p className="text-center text-gray-600 text-xs">
            Save your reference number: <span className="font-mono text-[#6d5b4e]">{booking.reference}</span>
          </p>
        </div>
      </div>
    </main>
  );
}
