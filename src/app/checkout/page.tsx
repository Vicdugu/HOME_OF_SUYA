"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CreditCard,
  Lock,
  MessageCircle,
  Tag,
  X,
  AlertCircle,
} from "lucide-react";
import { BookingStepper } from "@/components/BookingStepper";
import { OrderSummaryCard } from "@/components/OrderSummaryCard";
import { useRouter } from "next/navigation";
import { useOrder } from "@/context/OrderContext";
import { DELIVERY_OPTIONS, formatGBP } from "@/lib/business";
import { trackClientEvent } from "@/lib/client-analytics";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    hydrated, items, booking, bookingReady, customer, setCustomer, promo,
    applyPromoCode, removePromoCode, total, loadError,
  } = useOrder();
  const [checkingPromo, setCheckingPromo] = useState(false);
  useEffect(() => {
    if (hydrated && !bookingReady) router.replace("/book");
  }, [hydrated, bookingReady, router]);
  useEffect(() => { trackClientEvent("view_checkout_step", "checkout"); }, []);

  const deliveryInfo =
    DELIVERY_OPTIONS.find((d) => d.id === booking.deliveryType) ??
    DELIVERY_OPTIONS[0];
  const [fullName, setFullName] = useState(customer?.fullName ?? "");
  const [whatsapp, setWhatsapp] = useState(customer?.whatsapp ?? "");
  const [email, setEmail] = useState(customer?.email ?? "");
  const [addressLine, setAddressLine] = useState(customer?.addressLine ?? "");
  const [city, setCity] = useState(
    customer?.city ?? (booking.deliveryType === "CARDIFF" ? "Cardiff" : "")
  );
  const [postcode, setPostcode] = useState(customer?.postcode ?? "");
  const [notes, setNotes] = useState(customer?.notes ?? "");
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [promoInput, setPromoInput] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  useEffect(() => {
    if (formError) document.querySelector('[role="alert"]')?.scrollIntoView({ block: "center" });
  }, [formError]);
  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckingPromo(true);
    const res = await applyPromoCode(promoInput);
    setCheckingPromo(false);
    setPromoFeedback(res);
    if (res.ok) setPromoInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (items.length === 0) {
      setFormError("Your order is empty. Please add dishes from the menu first.");
      return;
    }
    if (!fullName.trim() || !whatsapp.trim() || !email.trim()) {
      setFormError(
        "Please complete your full name, WhatsApp number, and email address."
      );
      return;
    }
    if (deliveryInfo.requiresAddress && (!addressLine.trim() || !postcode.trim())) {
      setFormError(
        `Please enter your street address and postcode for ${deliveryInfo.label}.`
      );
      return;
    }
    if (!agreeTerms) {
      setFormError("Please agree to our Terms & Conditions to continue.");
      return;
    }

    if (booking.deliveryType === "CARDIFF" && !/^CF\d/i.test(postcode.trim())) {
      setFormError("Please enter a Cardiff (CF) postcode.");
      return;
    }
    if (!/^[\d\s+\-().]{7,20}$/.test(whatsapp.trim())) {
      setFormError("Enter a valid WhatsApp number.");
      return;
    }
    setSubmitting(true);
    setCustomer({
      fullName: fullName.trim(), whatsapp: whatsapp.trim(), email: email.trim(),
      addressLine: addressLine.trim(), city: city.trim(), postcode: postcode.trim().toUpperCase(),
      notes: notes.trim(),
    });
    trackClientEvent("advance_to_payment", "checkout", { hasEmail: true, needsAddress: deliveryInfo.requiresAddress });
    router.push("/payment");
  };

  if (loadError) return <p className="p-12 text-center">Cannot load your order. <a className="underline" href="/checkout">Retry</a></p>;
  if (!bookingReady) return null;

  return (
    <main className="min-h-screen bg-[#faf6f0] pb-20">
      <BookingStepper currentStep={3} />

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-10">
        <Link
          href="/book"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#7a6759] transition-colors hover:text-[#b91c2e]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Date &amp; Delivery
        </Link>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1c1410] sm:text-4xl">
          Your Details
        </h1>
        <p className="mt-1.5 text-sm text-[#5c4a3e]">
          How should we reach you with your live grill confirmation and updates?
        </p>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Form Column */}
          <div className="space-y-6 lg:col-span-8">
            <form
              onSubmit={handleSubmit}

              className="space-y-6 rounded-3xl border border-[#e5d9c8] bg-white p-6 shadow-xs sm:p-8"
            >
              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-[#f5c2c7] bg-[#fff5f6] px-4 py-3 text-sm text-[#991627]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Contact Info */}
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1c1410]">
                  Contact Details
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="fullName"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Amina Hassan"
                      className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="whatsapp"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                    >
                      WhatsApp Number *
                    </label>
                    <input
                      id="whatsapp"
                      type="tel"
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="+44 7700 000000"
                      className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                    />
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-[#7a6759]">
                      <MessageCircle className="h-3 w-3 text-[#1f7a4c]" />
                      We&apos;ll send order &amp; pickup/dispatch updates here.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                    >
                      Email Address *
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-[#7a6759]">
                      Booking confirmation &amp; receipt emailed here.
                    </p>
                  </div>
                </div>
              </div>

              {/* Conditional Delivery Address */}
              {hydrated && deliveryInfo.requiresAddress && (
                <div className="border-t border-[#ece2d4] pt-6">
                  <h2 className="font-display text-xl font-semibold text-[#1c1410]">
                    {booking.deliveryType === "CARDIFF"
                      ? "Cardiff Delivery Address"
                      : "UK Mainland Postage Address"}
                  </h2>
                  <p className="mt-1 text-xs text-[#6d5b4e]">
                    {booking.deliveryType === "CARDIFF"
                      ? "Please provide a valid Cardiff (CF) delivery address."
                      : "Dispatched chilled via Evri Next-Day across UK mainland."}
                  </p>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="addressLine"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                      >
                        Street Address &amp; House/Flat Number *
                      </label>
                      <input
                        id="addressLine"
                        type="text"
                        required
                        value={addressLine}
                        onChange={(e) => setAddressLine(e.target.value)}
                        placeholder="e.g. 24 Albany Road, Flat 2"
                        className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="city"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                      >
                        Town / City *
                      </label>
                      <input
                        id="city"
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Cardiff"
                        className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="postcode"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                      >
                        UK Postcode *
                      </label>
                      <input
                        id="postcode"
                        type="text"
                        required
                        value={postcode}
                        onChange={(e) => setPostcode(e.target.value)}
                        placeholder="CF24 3LN"
                        className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm uppercase text-[#1c1410] placeholder:normal-case placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Order Notes */}
              <div className="border-t border-[#ece2d4] pt-6">
                <label
                  htmlFor="notes"
                  className="block font-display text-xl font-semibold text-[#1c1410]"
                >
                  Special Instructions
                </label>
                <p className="mt-1 text-xs text-[#6d5b4e]">
                  Optional — let us know your preferred spice level, onion
                  preference, or any allergy details.
                </p>
                <textarea
                  id="notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Extra spicy yaji on the side, no onions, delivery buzzer info..."
                  className="mt-3 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Terms & Submit */}
              <div className="border-t border-[#ece2d4] pt-6">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox" required
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#b91c2e]"
                  />
                  <span className="text-xs leading-relaxed text-[#5c4a3e] sm:text-sm">
                    I agree to the{" "}
                    <Link
                      href="/terms-and-conditions" target="_blank" rel="noopener noreferrer"
                      className="font-semibold text-[#b91c2e] underline underline-offset-2"
                    >
                      Terms &amp; Conditions
                    </Link>{" "}
                    and acknowledge the allergen notice (peanuts &amp; dairy
                    handled in our kitchen).
                  </span>
                </label>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="inline-flex items-center gap-2 text-xs text-[#6d5b4e]">
                    <Lock className="h-4 w-4 text-[#1f7a4c]" />
                    <span>Secure checkout powered by SumUp</span>
                  </div>

                  <button
                    type="submit"
                    disabled={checkingPromo || submitting || !hydrated || items.length === 0}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#b91c2e] px-8 py-4 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#991627] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#cbbba8] cursor-pointer"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>
                      {submitting
                        ? "Opening payment…"
                        : `Continue to Payment (${formatGBP(total)})`}
                    </span>
                  </button>
                </div>
              </div>
            </form>

            {/* Promo Code Card */}
            <div className="rounded-3xl border border-[#e5d9c8] bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-[#a86f1c]" />
                  <h2 className="font-display text-lg font-semibold text-[#1c1410]">
                    Promo Code
                  </h2>
                </div>
              </div>

              {promo ? (
                <div className="mt-3 flex items-center justify-between rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-3 text-sm text-[#166534]">
                  <span>
                    <strong>{promo.code}</strong> applied — {promo.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      removePromoCode();
                      setPromoFeedback(null);
                    }}
                    aria-label="Remove promo code"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#166534] hover:underline cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleApplyPromo}
                  className="mt-3 flex flex-col gap-2.5 sm:flex-row"
                >
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter promo code"
                    className="flex-1 rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-2.5 text-sm uppercase text-[#1c1410] placeholder:normal-case placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit" disabled={checkingPromo}
                    className="rounded-xl bg-[#1c1410] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2a1f19] cursor-pointer"
                  >
                    {checkingPromo ? "Checking…" : "Apply"}
                  </button>
                </form>
              )}

              {promoFeedback && !promoFeedback.ok && (
                <p
                  className="mt-2 text-xs font-medium text-[#b91c2e]"
                >
                  {promoFeedback.message}
                </p>
              )}
            </div>
          </div>

          {/* Summary Column */}
          <div className="lg:sticky lg:top-24 lg:col-span-4">
            <OrderSummaryCard showBookingMeta showEditLinks />
          </div>
        </div>
      </div>
    </main>
  );
}
