"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { useOrder } from "@/context/OrderContext";
import { formatGBP } from "@/lib/business";

export function CartDrawer() {
  const {
    hydrated,
    items,
    cartOpen,
    setCartOpen,
    subtotal,
    itemCount,
    updateQuantity,
    removeItem,
    toastMessage,
    dismissToast,
  } = useOrder();

  useEffect(() => {
    if (!cartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cartOpen, setCartOpen]);

  return (
    <>
      {/* Live toast feedback when adding an item */}
      {toastMessage && !cartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-2xl border border-[#3d2e26] bg-[#120d0a] px-4 py-3 text-sm text-[#faf6f0] shadow-2xl"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4ade80]" />
          <span className="font-medium">{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              dismissToast();
              setCartOpen(true);
            }}
            className="ml-1 rounded-full bg-[#b91c2e] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#991627] cursor-pointer"
          >
            View ({itemCount})
          </button>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="text-[#9c8976] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Slide-over overlay */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            aria-label="Close order drawer"
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-[#120d0a]/65 backdrop-blur-xs transition-opacity"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Your Order"
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#faf6f0] text-[#1c1410] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#e5d9c8] bg-[#120d0a] px-6 py-5 text-[#faf6f0]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#dfa447]" />
                <h2 className="font-display text-xl font-semibold">
                  Your Order
                </h2>
                <span className="rounded-full bg-[#2a1f19] px-2.5 py-0.5 text-xs font-semibold text-[#dfa447] tabular-nums">
                  {hydrated ? itemCount : 0}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close drawer"
                className="rounded-full p-1.5 text-[#d4c4b2] transition-colors hover:bg-[#2a1f19] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {!hydrated || items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f2eae0] text-[#a86f1c]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold text-[#1c1410]">
                    Your grill box is empty
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-[#6d5b4e]">
                    Explore our charcoal-grilled Lamb, Beef, and Chicken Suya,
                    golden Masa, and chilled Northern drinks to start your order.
                  </p>
                  <Link href="/#menu" onClick={() => setCartOpen(false)} className="mt-6 rounded-full bg-[#1c1410] px-6 py-2.5 text-sm font-semibold text-[#faf6f0] transition-colors hover:bg-[#2a1f19] cursor-pointer"
                  >
                    Browse the Menu
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => (
                    <li
                      key={item.key}
                      className="flex gap-3.5 rounded-2xl border border-[#e5d9c8] bg-white p-3.5 shadow-xs"
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#f2eae0]">
                        <Image
                          unoptimized
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-base font-semibold leading-snug text-[#1c1410]">
                            {item.name}
                          </h3>
                          <span className="shrink-0 text-sm font-bold tabular-nums text-[#1c1410]">
                            {formatGBP(item.unitPrice * item.quantity)}
                          </span>
                        </div>

                        {item.details.length > 0 && (
                          <p className="mt-1 text-xs leading-relaxed text-[#6d5b4e]">
                            {item.details.join(" · ")}
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[#e5d9c8] bg-[#faf6f0]">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-l-full text-[#1c1410] transition-colors hover:bg-[#f2eae0] cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-7 text-center text-xs font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-r-full text-[#1c1410] transition-colors hover:bg-[#f2eae0] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#8c7361] transition-colors hover:text-[#b91c2e] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {hydrated && items.length > 0 && (
              <div className="border-t border-[#e5d9c8] bg-white px-6 py-5">
                <div className="flex items-center justify-between text-base">
                  <span className="font-medium text-[#5c4a3e]">Subtotal</span>
                  <span className="font-display text-xl font-bold tabular-nums text-[#1c1410]">
                    {formatGBP(subtotal)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#7a6759]">
                  Cardiff pickup is free. Delivery and postage rates are calculated in the next step.
                </p>

                <div className="mt-4 flex flex-col gap-2.5">
                  <Link
                    href="/book"
                    onClick={() => setCartOpen(false)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#b91c2e] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#991627]"
                  >
                    <span>Choose Date &amp; Delivery</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    className="w-full rounded-full border border-[#dfd2c0] bg-[#faf6f0] px-5 py-2.5 text-sm font-semibold text-[#1c1410] transition-colors hover:bg-[#f2eae0] cursor-pointer"
                  >
                    Continue Browsing
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
