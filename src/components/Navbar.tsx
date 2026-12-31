"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ShoppingBag,
  Phone,
  Smartphone,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useOrder } from "@/context/OrderContext";
import { BUSINESS, formatGBP } from "@/lib/business";

const NAV_LINKS = [
  { href: "/#menu", label: "Menu", match: "/" },
  { href: "/#how-it-works", label: "How It Works", match: "/#how-it-works" },
  { href: "/#delivery", label: "Delivery & Postage", match: "/#delivery" },
  { href: "/contact", label: "Catering", match: "/contact" },
  { href: "/track", label: "Track Order", match: "/track" },
];

export function Navbar() {
  const pathname = usePathname();
  const { hydrated, itemCount, subtotal, setCartOpen } = useOrder();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#3a2a21]/80 bg-[#120d0a]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-1 sm:gap-4 px-3 sm:px-6 xl:px-8">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg py-1 transition-opacity hover:opacity-90"
          aria-label="Home of Suya — Home"
        >
          <BrandLogo variant="light" showSubtitle />
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 xl:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.match !== "/" &&
              !link.match.startsWith("/#") &&
              pathname === link.match;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#2a1f19] text-[#dfa447]"
                    : "text-[#e5d9c8]/90 hover:bg-[#2a1f19]/70 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <a
            href={BUSINESS.phoneHref}
            className="hidden items-center gap-1.5 rounded-full border border-[#3d2e26] bg-[#1c1410] px-3.5 py-2 text-xs font-medium text-[#e5d9c8] transition-colors hover:border-[#dfa447]/60 hover:text-[#dfa447] 2xl:inline-flex"
          >
            <Phone className="h-3.5 w-3.5 text-[#dfa447]" />
            <span>{BUSINESS.phoneDisplay}</span>
          </a>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open order basket with ${hydrated ? itemCount : 0} items`}
            className="group relative inline-flex items-center gap-2.5 rounded-full bg-[#b91c2e] px-3 sm:px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#991627] active:scale-[0.98] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Your Order</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#120d0a]/45 px-1.5 py-0.5 text-xs font-bold tabular-nums text-[#fde6b5]">
              {hydrated ? itemCount : 0}
            </span>
            {hydrated && subtotal > 0 && (
              <span className="hidden border-l border-white/25 pl-2 text-xs font-semibold tabular-nums text-[#fde6b5] sm:inline">
                {formatGBP(subtotal)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#3d2e26] text-[#e5d9c8] transition-colors hover:border-[#dfa447]/60 hover:text-white xl:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-[#2a1f19] bg-[#140e0b] px-4 pb-5 pt-3 xl:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-base font-medium text-[#f2eae0] transition-colors hover:bg-[#2a1f19] hover:text-[#dfa447]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#2a1f19] pt-4 text-sm text-[#d4c4b2]">
            <a
              href={BUSINESS.phoneHref}
              className="inline-flex items-center gap-2 rounded-full border border-[#3d2e26] px-3.5 py-1.5 hover:border-[#dfa447] hover:text-[#dfa447]"
            >
              <Phone className="h-4 w-4 text-[#dfa447]" />
              {BUSINESS.phoneDisplay}
            </a>
            <Link
              href="/install"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-2 rounded-full border border-[#3d2e26] px-3.5 py-1.5 hover:border-[#dfa447] hover:text-[#dfa447]"
            >
              <Smartphone className="h-4 w-4 text-[#dfa447]" />
              Add to Home Screen
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
