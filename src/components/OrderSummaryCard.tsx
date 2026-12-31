"use client";

import React from "react";
import Link from "next/link";
import { Calendar, Clock, Truck, ShoppingBag, Tag } from "lucide-react";
import { formatDisplayDate, useOrder } from "@/context/OrderContext";
import {
  DELIVERY_OPTIONS,
  formatGBP,
} from "@/lib/business";

interface OrderSummaryCardProps {
  showBookingMeta?: boolean;
  showEditLinks?: boolean;
}

export function OrderSummaryCard({
  showBookingMeta = true,
  showEditLinks = true,
}: OrderSummaryCardProps) {
  const {
    hydrated,
    items,
    booking,
    promo,
    subtotal,
    discountAmount,
    deliveryFee,
    total,
  } = useOrder();

  const deliveryInfo =
    DELIVERY_OPTIONS.find((d) => d.id === booking.deliveryType) ??
    DELIVERY_OPTIONS[0];


  return (
    <aside className="rounded-3xl border border-[#e5d9c8] bg-[#16100c] p-6 text-[#f2eae0] shadow-xl">
      <div className="flex items-center justify-between gap-2 border-b border-[#2c211a] pb-4">
        <div className="flex items-center gap-2.5">
          <ShoppingBag className="h-5 w-5 text-[#dfa447]" />
          <h2 className="font-display text-xl font-semibold text-white">
            Order Summary
          </h2>
        </div>
        {showEditLinks && (
          <Link
            href="/#menu"
            className="text-xs font-semibold text-[#dfa447] underline-offset-4 hover:underline"
          >
            Edit items
          </Link>
        )}
      </div>

      {!hydrated ? (
        <div className="py-8 text-center text-sm text-[#9c8976]">
          Loading your grill box...
        </div>
      ) : items.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm text-[#cab8a5]">Your grill box is empty.</p>
          <Link
            href="/#menu"
            className="mt-4 inline-flex items-center justify-center rounded-full bg-[#b91c2e] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#991627]"
          >
            Return to Menu
          </Link>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-[#2c211a] py-2">
            {items.map((item) => (
              <li key={item.key} className="py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {item.name}{" "}
                      <span className="font-normal text-[#dfa447]">
                        ×{item.quantity}
                      </span>
                    </p>
                    {item.details.length > 0 && (
                      <p className="mt-1 text-xs leading-relaxed text-[#ab9784]">
                        {item.details.join(" · ")}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-[#f2eae0]">
                    {formatGBP(item.unitPrice * item.quantity)}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-[#2c211a] pt-4 text-sm">
            <div className="flex items-center justify-between text-[#cab8a5]">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-white">
                {formatGBP(subtotal)}
              </span>
            </div>

            {discountAmount > 0 && promo && (
              <div className="flex items-center justify-between text-[#4ade80]">
                <span className="inline-flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5" />
                  Promo ({promo.code})
                </span>
                <span className="tabular-nums font-semibold">
                  −{formatGBP(discountAmount)}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between text-[#cab8a5]">
              <span>{deliveryInfo.shortLabel}</span>
              <span className="tabular-nums font-medium text-white">
                {deliveryFee === 0 ? "Free" : formatGBP(deliveryFee)}
              </span>
            </div>

            <div className="flex items-baseline justify-between border-t border-[#2c211a] pt-3">
              <span className="text-base font-semibold text-white">Total</span>
              <span className="font-display text-2xl font-bold tabular-nums text-[#dfa447]">
                {formatGBP(total)}
              </span>
            </div>
          </div>

          {showBookingMeta && (
            <div className="mt-5 space-y-2.5 rounded-2xl border border-[#2c211a] bg-[#1e1611] p-4 text-xs text-[#d4c4b2]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold uppercase tracking-[0.14em] text-[#dfa447]">
                  Fulfilment Slot
                </span>
                {showEditLinks && (
                  <Link
                    href="/book"
                    className="text-[11px] font-semibold text-[#dfa447] hover:underline"
                  >
                    Change
                  </Link>
                )}
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 shrink-0 text-[#dfa447]" />
                <span>{formatDisplayDate(booking.dateIso)}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#dfa447]" />
                <span>{booking.slotLabel || "Choose a time"}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Truck className="h-4 w-4 shrink-0 text-[#dfa447]" />
                <span>{deliveryInfo.label}</span>
              </div>
            </div>
          )}
        </>
      )}
    </aside>
  );
}
