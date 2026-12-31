import React from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Smartphone, Flame } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { BUSINESS } from "@/lib/business";

export function Footer() {
  return (
    <footer className="border-t border-[#2a1f19] bg-[#120d0a] text-[#d4c4b2]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-block">
              <BrandLogo variant="light" showSubtitle />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#bba894]">
              A genuine taste of home. Authentic Northern Nigerian charcoal Suya,
              crispy rice Masa, and chilled heritage drinks crafted in Cardiff
              with all the right spices.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#3d2e26] bg-[#1c1410] px-3.5 py-1.5 text-xs font-medium text-[#dfa447]">
              <Flame className="h-3.5 w-3.5 text-[#c41e3a]" />
              <span>{BUSINESS.cookingDaysSummary}</span>
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#dfa447]">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/#menu"
                  className="transition-colors hover:text-white"
                >
                  Order Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/book"
                  className="transition-colors hover:text-white"
                >
                  Date &amp; Delivery
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors hover:text-white"
                >
                  Event Catering
                </Link>
              </li>
              <li>
                <Link
                  href="/install"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  <Smartphone className="h-3.5 w-3.5 text-[#dfa447]" />
                  Install Phone App
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#dfa447]">
              Contact &amp; Kitchen
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={BUSINESS.emailHref}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#dfa447]" />
                  <span>{BUSINESS.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={BUSINESS.phoneHref}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#dfa447]" />
                  <span>{BUSINESS.phoneDisplay}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#dfa447]" />
                <span>
                  {BUSINESS.location}
                  <span className="block text-xs text-[#9c8976]">
                    Cardiff Pickup, Delivery &amp; UK Mainland Evri Next-Day Postage
                  </span>
                </span>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#dfa447]">
              Policies &amp; Allergens
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/terms-and-conditions"
                  className="transition-colors hover:text-white"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="transition-colors hover:text-white"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/cookie-policy"
                  className="transition-colors hover:text-white"
                >
                  Cookie Policy
                </Link>
              </li>
            </ul>
            <p className="mt-4 rounded-xl border border-[#2f221b] bg-[#1a130f] p-3 text-xs leading-relaxed text-[#bba894]">
              <strong className="text-[#dfa447]">Allergen Notice:</strong> Our
              traditional yaji suya spice contains roasted peanuts. Dairy and
              tree nuts are handled in our kitchen.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#2a1f19] pt-6 text-xs text-[#8f7c6a] sm:flex-row">
          <p>
            {`© ${BUSINESS.copyrightYear} ${BUSINESS.name}. All rights reserved.`}
          </p>
          <p>Freshly grilled in Cardiff · Shipped chilled across the UK</p>
        </div>
      </div>
    </footer>
  );
}
