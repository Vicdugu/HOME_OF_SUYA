"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  MapPin,
  Package,
  Truck,
  ChefHat,
  CheckCircle2,
} from "lucide-react";
import { BookingStepper } from "@/components/BookingStepper";
import { OrderSummaryCard } from "@/components/OrderSummaryCard";
import {
  parseLocalIsoDate,
  toLocalIsoDate,
  useOrder,
} from "@/context/OrderContext";
import { DELIVERY_OPTIONS, formatGBP } from "@/lib/business";
import { getEarliestSelectableDate } from "@/lib/availability";
import type { DayAvailabilitySnapshot } from "@/lib/booking-availability";
import { trackClientEvent } from "@/lib/client-analytics";
import { deliveryEnabled, minimumOrder } from "@/lib/storefront-cart";
import { getDeliveryFee } from "@/lib/delivery-pricing";
import type { DeliveryType } from "@/types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function BookPage() {
  const router = useRouter();
  const { hydrated, items, subtotal, booking, updateBooking, settings, bookingReady, loadError } = useOrder();
  const [days, setDays] = useState<DayAvailabilitySnapshot[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [viewYear, setViewYear] = useState(0);
  const [viewMonth, setViewMonth] = useState(0);
  const now = new Date();
  const todayIso = toLocalIsoDate(now);
  const isPostage = booking.deliveryType === "POSTAGE";
  const minDate = toLocalIsoDate(getEarliestSelectableDate(booking.deliveryType, now));
  const available = (days ?? []).filter(day => day.date >= minDate &&
    day.slots.some(slot => slot.remainingByDelivery[booking.deliveryType] > 0));
  const selected = available.find(day => day.date === booking.dateIso);
  const firstDate = available[0]?.date;
  const activeDate = selected?.date || firstDate || minDate;

  useEffect(() => {
    trackClientEvent("view_booking_step", "book");
    const controller = new AbortController();
    fetch("/api/availability", { signal: controller.signal, cache: "no-store" })
      .then(async response => {
        const result = await response.json();
        if (!response.ok || !Array.isArray(result.days)) throw new Error();
        setDays(result.days);
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (hydrated && !items.length) router.replace("/#menu");
  }, [hydrated, items.length, router]);

  useEffect(() => {
    const date = parseLocalIsoDate(activeDate);
    setViewYear(date.getFullYear());
    setViewMonth(date.getMonth());
    if (hydrated && days && !selected && booking.dateIso !== (firstDate ?? "")) {
      updateBooking({ dateIso: firstDate ?? "", timeSlotId: "", slotLabel: "" });
    }
  }, [activeDate, booking.dateIso, days, firstDate, hydrated, selected, updateBooking]);

  useEffect(() => {
    if (!selected || !booking.timeSlotId) return;
    const slot = selected.slots.find(entry => entry.id === booking.timeSlotId);
    if (!slot || slot.remainingByDelivery[booking.deliveryType] <= 0) {
      updateBooking({ timeSlotId: "", slotLabel: "" });
    } else if (slot.label !== booking.slotLabel) {
      updateBooking({ slotLabel: slot.label });
    }
  }, [booking, selected, updateBooking]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: (string | null)[] = [];
    for (let i = 0; i < startWeekday; i += 1) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const date = new Date(viewYear, viewMonth, d);
      cells.push(toLocalIsoDate(date));
    }
    return cells;
  }, [viewYear, viewMonth]);

  const monthHeading = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric",
    });
  }, [viewYear, viewMonth]);

  const selectedIsSunday = useMemo(() => {
    if (!booking.dateIso) return false;
    return parseLocalIsoDate(booking.dateIso).getDay() === 0;
  }, [booking.dateIso]);

  const handleDeliveryChange = (deliveryType: DeliveryType) => {
    if (booking.deliveryType !== deliveryType) updateBooking({ deliveryType, timeSlotId: "", slotLabel: "" });
  };

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const canProceed = bookingReady && selected?.slots.some(slot =>
    slot.id === booking.timeSlotId && slot.remainingByDelivery[booking.deliveryType] > 0);
  if (failed || loadError) return (
    <p className="p-12 text-center" role="alert">Booking options could not load. <button className="underline" onClick={() => window.location.reload()}>Retry</button></p>
  );
  if (!settings || !days || !viewYear) return <p className="p-12 text-center">Checking availability…</p>;

  return (
    <main className="min-h-screen bg-[#faf6f0] pb-20">
      <BookingStepper currentStep={2} />

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/#menu"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#7a6759] transition-colors hover:text-[#b91c2e]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Menu
            </Link>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1c1410] sm:text-4xl">
              Choose Date &amp; Delivery
            </h1>
            <p className="mt-1.5 text-sm text-[#5c4a3e]">
              Choose from the kitchen’s available dates and times. Same-day orders close at 6:00 PM.
            </p>
          </div>

          <Link
            href="/contact"
            className="inline-flex items-center gap-2.5 rounded-2xl border border-[#e0d3c2] bg-white px-4 py-3 text-xs font-semibold text-[#1c1410] shadow-xs transition-colors hover:border-[#c88a2e]"
          >
            <ChefHat className="h-4 w-4 text-[#b91c2e]" />
            <span>
              Hosting a party or bulk trays?{" "}
              <span className="text-[#b91c2e] underline underline-offset-2">
                Request Catering
              </span>
            </span>
          </Link>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Left selection column */}
          <div className="space-y-8 lg:col-span-8">
            {/* Step 1: Delivery Type */}
            <section className="rounded-3xl border border-[#e5d9c8] bg-white p-6 shadow-xs sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#b91c2e] text-xs font-bold text-white">
                  1
                </span>
                <h2 className="font-display text-xl font-semibold text-[#1c1410]">
                  Choose Delivery Type
                </h2>
              </div>

              <div className="mt-5 grid gap-3.5">
                {DELIVERY_OPTIONS.map((opt) => {
                  const enabled = deliveryEnabled(opt.id, settings);
                  const active = enabled && booking.deliveryType === opt.id;
                  const liveFee = getDeliveryFee(opt.id, subtotal, settings);
                  const min = minimumOrder(opt.id, settings);
                  const Icon =
                    opt.id === "PICKUP"
                      ? MapPin
                      : opt.id === "CARDIFF"
                      ? Truck
                      : Package;

                  return (
                    <button
                      key={opt.id}
                      disabled={!enabled}
                      type="button"
                      onClick={() => handleDeliveryChange(opt.id)}
                      aria-pressed={active}
                      className={`flex flex-col sm:flex-row w-full disabled:opacity-60 disabled:cursor-not-allowed items-start justify-between gap-4 rounded-2xl border p-4 text-left transition-all cursor-pointer sm:p-5 ${
                        active
                          ? "border-[#b91c2e] bg-[#fff5f6] ring-1 ring-[#b91c2e]/30"
                          : "border-[#e5d9c8] bg-[#faf6f0]/60 hover:border-[#cbbba8] hover:bg-white"
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <span
                          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            active
                              ? "bg-[#b91c2e] text-white"
                              : "bg-[#f2eae0] text-[#a86f1c]"
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-lg font-semibold text-[#1c1410]">
                              {opt.label}
                            </span>
                            {active && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#b91c2e] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                                <CheckCircle2 className="h-3 w-3" />
                                Selected
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#5c4a3e] sm:text-sm">
                            {enabled ? opt.description : "Currently unavailable"}
                            {enabled && min > 0 && <strong className="block">Minimum order {formatGBP(min)}</strong>}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 pl-14 sm:pl-0 sm:text-right">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-bold tabular-nums ${
                            active
                              ? "bg-[#1c1410] text-[#dfa447]"
                              : "bg-[#f2eae0] text-[#1c1410]"
                          }`}
                        >
                          {liveFee === 0 ? "Free" : `+${formatGBP(liveFee)}`}
                        </span>
                        {opt.id === "POSTAGE" && (
                          <span className="mt-1 block text-[11px] text-[#7a6759]">
                            {subtotal > 25 ? "Over £25 rate" : "Up to £25 rate"}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Select Date */}
            <section className="rounded-3xl border border-[#e5d9c8] bg-white p-6 shadow-xs sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#b91c2e] text-xs font-bold text-white">
                    2
                  </span>
                  <h2 className="font-display text-xl font-semibold text-[#1c1410]">
                    Select a Date
                  </h2>
                </div>

                <div className="inline-flex items-center gap-2 rounded-full border border-[#e5d9c8] bg-[#faf6f0] px-2 py-1">
                  <button
                    type="button"
                    onClick={() => shiftMonth(-1)}
                    disabled={toLocalIsoDate(new Date(viewYear, viewMonth, 1)) <= minDate}
                    aria-label="Previous month"
                    className="rounded-full p-1 text-[#5c4a3e] hover:bg-[#e5d9c8] hover:text-[#1c1410] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="min-w-32 text-center text-xs font-bold text-[#1c1410]">
                    {monthHeading}
                  </span>
                  <button
                    type="button"
                    onClick={() => shiftMonth(1)}
                    disabled={toLocalIsoDate(new Date(viewYear, viewMonth + 1, 1)) > (days[days.length - 1]?.date ?? minDate)}
                    aria-label="Next month"
                    className="rounded-full p-1 text-[#5c4a3e] hover:bg-[#e5d9c8] hover:text-[#1c1410] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {isPostage && (
                <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#e8cfa1] bg-[#fbf0da] px-4 py-3 text-xs text-[#69410b]">
                  <CalendarIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#a86f1c]" />
                  <span>
                    <strong>UK Postage Notice:</strong> Evri next-day postal
                    orders require advance booking. Sunday postage bookings are
                    dispatched on Monday.
                  </span>
                </div>
              )}

              <div className="mt-5">
                <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-[#8a7768]">
                  {WEEKDAYS.map((day) => (
                    <div key={day} className="py-1.5">
                      {day}
                    </div>
                  ))}
                </div>

                <div className="mt-1 grid grid-cols-7 gap-1.5">
                  {calendarDays.map((iso, idx) => {
                    if (!iso) {
                      return <div key={`empty-${idx}`} className="h-11" />;
                    }
                    const dayNum = Number(iso.split("-")[2]);
                    const isDisabled = !available.some(day => day.date === iso);
                    const isSelected = booking.dateIso === iso;
                    const isToday = iso === todayIso;

                    return (
                      <button
                        key={iso}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => updateBooking({ dateIso: iso, timeSlotId: "", slotLabel: "" })}
                        aria-pressed={isSelected}
                        className={`relative flex h-11 flex-col items-center justify-center rounded-xl text-sm font-semibold transition-all ${
                          isDisabled
                            ? "cursor-not-allowed text-[#cbbba8]/70"
                            : isSelected
                            ? "cursor-pointer bg-[#b91c2e] text-white shadow-sm"
                            : "cursor-pointer border border-transparent bg-[#faf6f0] text-[#1c1410] hover:border-[#b91c2e]/50 hover:bg-[#fff5f6]"
                        }`}
                      >
                        <span className="tabular-nums">{dayNum}</span>
                        {isToday && !isSelected && (
                          <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#c88a2e]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedIsSunday && isPostage && (
                <p className="mt-4 rounded-xl bg-[#f2eae0] px-3.5 py-2.5 text-xs font-medium text-[#5c4a3e]">
                  You selected a Sunday for UK Postage — your chilled Evri
                  parcel will dispatch first thing Monday morning.
                </p>
              )}
            </section>

            {/* Step 3: Time Slot */}
            <section className="rounded-3xl border border-[#e5d9c8] bg-white p-6 shadow-xs sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#b91c2e] text-xs font-bold text-white">
                  3
                </span>
                <h2 className="font-display text-xl font-semibold text-[#1c1410]">
                  Select a Time Slot
                </h2>
              </div>

              <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                {!selected && <p>No available times for this option.</p>}
                {selected?.slots.map((slot) => {
                  const active = booking.timeSlotId === slot.id && slot.remainingByDelivery[booking.deliveryType] > 0;
                  const left = slot.remainingByDelivery[booking.deliveryType];
                  return (
                    <button
                      key={slot.id}
                      disabled={left <= 0}
                      type="button"
                      onClick={() => updateBooking({ timeSlotId: slot.id, slotLabel: slot.label })}
                      aria-pressed={active}
                      className={`flex flex-col items-start disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                        active
                          ? "border-[#b91c2e] bg-[#b91c2e] text-white shadow-md"
                          : "border-[#e5d9c8] bg-[#faf6f0] text-[#1c1410] hover:border-[#b91c2e]/50"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <Clock
                          className={`h-4 w-4 ${
                            active ? "text-[#fde6b5]" : "text-[#a86f1c]"
                          }`}
                        />
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            active
                              ? "bg-white/20 text-white"
                              : "bg-[#e9f7ef] text-[#1f7a4c]"
                          }`}
                        >
                          {left} slots left
                        </span>
                      </div>
                      <span className="mt-3 font-display text-lg font-semibold">
                        {slot.label}
                      </span>
                      <span
                        className={`mt-0.5 text-xs ${
                          active ? "text-[#ffe4e8]" : "text-[#6d5b4e]"
                        }`}
                      >
                        {left > 0 ? "Available" : "Sold out"}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#7a6759]">
                Live slot availability updates for your selected delivery
                option. Unpaid bookings hold a slot briefly before reopening.
              </p>

              {/* Before You Book checklist */}
              <div className="mt-6 rounded-2xl border border-[#ece2d4] bg-[#faf6f0] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#5c4a3e]">
                  <Info className="h-4 w-4 text-[#a86f1c]" />
                  <span>Before You Book</span>
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#5c4a3e]">
                  <li>
                    • Same-day Cardiff pickup and delivery close at 6:00 PM on
                    your booking day.
                  </li>
                  <li>
                    • UK Mainland Evri postage requires 24-hour advance notice
                    and cannot be placed same-day.
                  </li>
                  <li>
                    • Need party trays or event catering? Use our{" "}
                    <Link
                      href="/contact"
                      className="font-semibold text-[#b91c2e] underline underline-offset-2"
                    >
                      Catering Enquiry
                    </Link>{" "}
                    form for a tailored quote.
                  </li>
                </ul>
              </div>

              {subtotal < minimumOrder(booking.deliveryType, settings) && (
              <p role="status" className="text-sm font-semibold text-[#991627]">
                Add {formatGBP(minimumOrder(booking.deliveryType, settings) - subtotal)} more or choose another delivery option.
              </p>
            )}

            {/* Continue CTA */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/#menu"
                  className="rounded-full border border-[#dfd2c0] px-5 py-3 text-sm font-semibold text-[#1c1410] transition-colors hover:bg-[#f2eae0]"
                >
                  ← Add More Items
                </Link>
                <button
                  type="button"
                  disabled={!canProceed}
                  onClick={() => {
                  trackClientEvent("advance_to_checkout", "book", {
                    deliveryType: booking.deliveryType, bookingDate: booking.dateIso, timeSlot: booking.timeSlotId,
                  });
                  router.push("/checkout");
                }}
                  className={`inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all ${
                    canProceed
                      ? "cursor-pointer bg-[#b91c2e] hover:bg-[#991627] active:scale-[0.98]"
                      : "cursor-not-allowed bg-[#cbbba8]"
                  }`}
                >
                  <span>Continue to Your Details</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>
          </div>

          {/* Right Sticky Order Summary */}
          <div className="lg:sticky lg:top-24 lg:col-span-4">
            <OrderSummaryCard showBookingMeta showEditLinks />
          </div>
        </div>
      </div>
    </main>
  );
}
