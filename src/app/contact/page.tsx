"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChefHat,
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  Users,
  Calendar,
  Sparkles,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import { BUSINESS } from "@/lib/business";

const SERVICE_STYLES = {
  "Not sure yet": "UNSURE",
  "Pickup trays": "PICKUP",
  "Delivered catering": "DELIVERY",
  "Full service event": "FULL_SERVICE",
};

const CATERING_FORMATS = [
  {
    title: "Party Suya & Masa Trays",
    detail:
      "Generous sharing trays of Lamb, Beef, and Chicken Suya, crispy Masa, roasted corn, and fresh veggies ready for collection.",
  },
  {
    title: "Delivered Catering Spread",
    detail:
      "Freshly fired trays and chilled bottles of Zobo, Fura, Kunu Aya & Ginger delivered directly to your Cardiff or South Wales venue.",
  },
  {
    title: "Full-Service Celebrations",
    detail:
      "Bespoke packages for weddings, birthdays, corporate lunches, and community gatherings tailored to your guest count and budget.",
  },
];

export default function ContactPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [venue, setVenue] = useState("");
  const [budget, setBudget] = useState("");
  const [serviceStyle, setServiceStyle] = useState<keyof typeof SERVICE_STYLES>("Not sure yet");
  const [postcode, setPostcode] = useState("");
  const [details, setDetails] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !email.trim() || !details.trim()) {
      setError(
        "Please enter your name, email address, and a few details about your event."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          eventDate,
          guestCount,
          venue: venue.trim(),
          budget: budget.trim(),
          serviceStyle: SERVICE_STYLES[serviceStyle],
          deliveryArea: postcode.trim().toUpperCase(),
          message: details.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit your enquiry right now.");
        return;
      }
      setSubmittedRef(data.enquiryId);
    } catch {
      setError("Network error while sending your enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#faf6f0] pb-20">
      {/* Header Banner */}
      <section className="relative overflow-hidden bg-[#120d0a] py-14 text-[#faf6f0] sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#b91c2e]/25 blur-[110px]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#dfa447] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#dfa447]/35 bg-[#231812] px-3.5 py-1 text-xs font-semibold text-[#f2ca7d]">
              <ChefHat className="h-3.5 w-3.5 text-[#df3b4e]" />
              Hosting a Party or Group Event
            </span>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Catering &amp; Contact Us
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#d4c4b2]">
              Use this form for party catering, bulk Suya &amp; Masa trays,
              private celebrations, or any bespoke booking that needs a custom
              quote.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Form */}
          <div className="lg:col-span-8">
            {submittedRef ? (
              <div className="rounded-3xl border border-[#e5d9c8] bg-white p-8 text-center shadow-sm sm:p-12">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e9f7ef] text-[#1f7a4c]">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-[#1f7a4c]">
                  Enquiry Received
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[#1c1410]">
                  We&apos;ve got your catering request!
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#5c4a3e]">
                  Reference{" "}
                  <strong className="font-mono text-[#b91c2e]">
                    {submittedRef}
                  </strong>
                  . Our team will review your event details and reply with a
                  custom quote shortly.
                </p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <Link
                    href="/#menu"
                    className="rounded-full bg-[#b91c2e] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#991627]"
                  >
                    Explore the Menu
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRef(null);
                      setDetails("");
                    }}
                    className="rounded-full border border-[#dfd2c0] px-6 py-3 text-sm font-semibold text-[#1c1410] transition-colors hover:bg-[#f2eae0] cursor-pointer"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                  className="space-y-6 rounded-3xl border border-[#e5d9c8] bg-white p-6 shadow-xs sm:p-8"
              >
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#1c1410]">
                    Catering Enquiry Details
                  </h2>
                  <p className="mt-1 text-xs text-[#6d5b4e]">
                    Fields marked with * are required. Share as much as you know
                    and we&apos;ll help shape the rest.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-2xl border border-[#f5c2c7] bg-[#fff5f6] px-4 py-3 text-sm text-[#991627]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="c-name"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="c-email"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                    >
                      Email Address *
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="c-phone"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                    >
                      Phone / WhatsApp (Optional)
                    </label>
                    <input
                      id="c-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+44 7700 000000"
                      className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="c-date"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                    >
                      Event Date (Optional)
                    </label>
                    <input
                      id="c-date"
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="c-guests"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                    >
                      Estimated Guest Count
                    </label>
                    <input
                      id="c-guests"
                      type="number"
                      min={1}
                      value={guestCount}
                      onChange={(e) => setGuestCount(e.target.value)}
                      placeholder="e.g. 40"
                      className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="c-style"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                    >
                      Service Style
                    </label>
                    <select
                      id="c-style"
                      value={serviceStyle}
                      onChange={(e) => setServiceStyle(e.target.value as keyof typeof SERVICE_STYLES)}
                      className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                    >
                      {Object.keys(SERVICE_STYLES).map((style) => (
                        <option key={style} value={style}>
                          {style}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="c-venue"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                    >
                      Venue / Event Location
                    </label>
                    <input
                      id="c-venue"
                      type="text"
                      value={venue}
                      onChange={(e) => setVenue(e.target.value)}
                      placeholder="e.g. Cardiff Bay Hall or Home"
                      className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="c-postcode"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                    >
                      Delivery Area / Postcode
                    </label>
                    <input
                      id="c-postcode"
                      type="text"
                      value={postcode}
                      onChange={(e) => setPostcode(e.target.value)}
                      placeholder="e.g. CF10"
                      className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="c-budget"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                    >
                      Approximate Budget (Optional)
                    </label>
                    <input
                      id="c-budget"
                      type="text"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="e.g. £300 – £600"
                      className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="c-details"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5c4a3e]"
                    >
                      Enquiry Details *
                    </label>
                    <textarea
                      id="c-details"
                  minLength={10}
                      rows={4}
                      required
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Tell us about your preferred meats (Lamb, Beef, Chicken Suya), Masa, drinks (Zobo, Fura, Kunu Aya), dietary notes, and service timings..."
                      className="mt-1.5 w-full rounded-xl border border-[#dfd2c0] bg-[#faf6f0] px-4 py-3 text-sm text-[#1c1410] placeholder:text-[#9c8976] focus:border-[#b91c2e] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#b91c2e] px-8 py-4 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#991627] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#cbbba8] sm:w-auto cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {submitting ? "Sending Request..." : "Request Catering Quote"}
                  </span>
                </button>
              </form>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-[#e5d9c8] bg-[#16100c] p-6 text-[#f2eae0] shadow-lg">
              <h2 className="font-display text-xl font-semibold text-white">
                What to Include
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-[#cab8a5]">
                <li className="flex items-start gap-2.5">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#dfa447]" />
                  <span>Preferred event date and ideal serving time</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#dfa447]" />
                  <span>Estimated guest count and meat preferences</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#dfa447]" />
                  <span>Venue address or Cardiff/UK delivery area</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ChefHat className="mt-0.5 h-4 w-4 shrink-0 text-[#dfa447]" />
                  <span>Pickup trays, delivered catering, or full service</span>
                </li>
              </ul>

              <div className="mt-6 space-y-2.5 border-t border-[#2c211a] pt-5 text-sm">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#dfa447]">
                  Direct Kitchen Line
                </p>
                <a
                  href={BUSINESS.phoneHref}
                  className="flex items-center gap-2.5 text-white hover:text-[#dfa447]"
                >
                  <Phone className="h-4 w-4 text-[#dfa447]" />
                  <span>{BUSINESS.phoneDisplay}</span>
                </a>
                <a
                  href={BUSINESS.emailHref}
                  className="flex items-center gap-2.5 text-white hover:text-[#dfa447]"
                >
                  <Mail className="h-4 w-4 text-[#dfa447]" />
                  <span>{BUSINESS.email}</span>
                </a>
              </div>
            </div>

            <div className="space-y-3.5 rounded-3xl border border-[#e5d9c8] bg-white p-6">
              <h2 className="font-display text-lg font-semibold text-[#1c1410]">
                Catering Formats
              </h2>
              {CATERING_FORMATS.map((fmt) => (
                <div
                  key={fmt.title}
                  className="rounded-2xl bg-[#faf6f0] p-4"
                >
                  <h3 className="font-display text-base font-semibold text-[#1c1410]">
                    {fmt.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5c4a3e]">
                    {fmt.detail}
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
