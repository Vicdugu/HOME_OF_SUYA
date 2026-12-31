"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Flame,
  Check,
  AlertTriangle,
  Plus,

  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useOrder } from "@/context/OrderContext";
import { formatGBP } from "@/lib/business";
import { deliveryEnabled, individualGroup, mealPhoto, selectedLines } from "@/lib/storefront-cart";
import { getDeliveryFee } from "@/lib/delivery-pricing";
import type { DeliveryType, MealDTO, MealVariationSelection } from "@/types";

export function DeliveryBadge({ type }: { type: DeliveryType }) {
  const { settings, subtotal } = useOrder();
  if (!settings) return type === "PICKUP" ? "Free" : "Check availability";
  if (!deliveryEnabled(type, settings)) return "Unavailable";
  const fee = getDeliveryFee(type, subtotal, settings);
  return fee ? formatGBP(fee) : "Free";
}

const categories = [
  { id: "all", label: "Full Menu" },
  { id: "suya", label: "Charcoal Suya" },
  { id: "sides", label: "Masa & Sides" },
  { id: "drinks", label: "Northern Drinks" },
] as const;

function category(meal: MealDTO) {
  if (/drink|zobo|fura|kunu|juice/i.test(meal.name)) return "drinks";
  return /suya|chicken|lamb|beef|platter/i.test(meal.name) ? "suya" : "sides";
}

function MealCard({ item }: { item: MealDTO }) {
  const { addItem } = useOrder();
  const [justAdded, setJustAdded] = useState(false);
  const individual = individualGroup(item);
  const [selection, setSelection] = useState<MealVariationSelection>(() =>
    Object.fromEntries(item.variationGroups.map(group => [
      group.id, (group.selectionType === "SINGLE" || group === individual) && group.options.length
        ? [group.options[0].id] : [],
    ]))
  );
  const lines = selectedLines(item, selection);
  const price = lines.reduce((sum, line) => sum + line.unitPrice, 0);
  const available = item.isAvailable && item.stockStatus !== "SOLD_OUT";
  const complete = price > 0 && item.variationGroups.every(group =>
    group.selectionType !== "SINGLE" || selection[group.id].length === 1);
  const stock = !available ? "Unavailable" : item.stockStatus === "LOW_STOCK" ? "Low Stock" : "In Stock";

  function handleAdd() {
    if (!available || !complete) return;
    lines.forEach(addItem);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-[#e5d9c8] bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d4bfa4] hover:shadow-xl">
      {/* Photo */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1c1410]">
        <Image
          src={mealPhoto(item)}
          unoptimized
          alt={item.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120d0a]/60 via-transparent to-[#120d0a]/20" />

        <div className="absolute left-3.5 top-3.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-[#120d0a]/85 px-3 py-1 text-xs font-semibold text-white">{stock}</span>
        </div>
        {item.spiceLevel && (
          <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-[#991627]/90 px-3 py-1 text-xs capitalize text-white">
            <Flame size={14} /> {item.spiceLevel.toLowerCase().replaceAll("_", " ")}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="break-words font-display text-2xl font-semibold tracking-tight text-[#1c1410]">
            {item.name}
          </h3>
          <span className="shrink-0 text-sm font-semibold text-[#7a6759]">
            <strong className="font-display text-lg text-[#1c1410] tabular-nums">
              {formatGBP(price)}
            </strong>
          </span>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-[#5c4a3e]">
          {item.description}
        </p>

        <div className="mt-3 flex items-center gap-1.5 rounded-xl bg-[#fbf0da]/80 px-3 py-1.5 text-xs font-medium text-[#7c4d0f]">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#a86f1c]" />
          <span>{item.allergenInfo || "Ask us about allergens before ordering."}</span>
        </div>

        {available && item.variationGroups.length > 0 && (
          <div className="mt-5 space-y-4 rounded-2xl border border-[#ece2d4] bg-[#faf6f0] p-4">
            {item.variationGroups.map((group, index) => {
              const multiple = group.selectionType === "MULTIPLE";
              const ids = selection[group.id];
              return (
                <fieldset key={group.id}>
                  <legend className="mb-2 text-sm font-bold">
                    {index + 1}. {group.name}
                    {multiple && <span className="ml-2 text-xs font-medium text-[#7a6759]">Select multiple</span>}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {group.options.map(option => {
                      const active = ids.includes(option.id);
                      return (
                        <button key={option.id} type="button" aria-pressed={active}
                          onClick={() => setSelection({
                            ...selection,
                            [group.id]: !multiple ? [option.id] : active
                              ? ids.filter(id => id !== option.id) : [...ids, option.id],
                          })}
                          className={`flex grow items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${active
                            ? "border-[#b91c2e] bg-[#b91c2e] text-white"
                            : "border-[#dfd2c0] bg-white hover:border-[#b91c2e]"}`}>
                          {active && <Check size={14} />}
                          {option.name}
                          {option.price > 0 && <span>{formatGBP(option.price)}</span>}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </div>
        )}
        {/* Footer CTA */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div>
            <span className="block text-[11px] font-medium text-[#7a6759]">
              Selected total
            </span>
            <span className="font-display text-2xl font-bold tabular-nums text-[#1c1410]">
              {formatGBP(price)}
            </span>
          </div>
          <button
            type="button"
            disabled={!available || !complete}
            onClick={handleAdd}
            className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98] cursor-pointer ${
              justAdded
                ? "bg-[#1f7a4c] hover:bg-[#19653e]"
                : "bg-[#b91c2e] hover:bg-[#991627]"
            }`}
          >
            {!available ? stock : !complete ? "Choose options" : justAdded ? (
              <>
                <Check className="h-4 w-4" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>Add to Order</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export function MenuSection() {
  const [activeCategory, setActiveCategory] = useState<(typeof categories)[number]["id"]>("all");
  const { hydrated, itemCount, subtotal, setCartOpen, meals, loadError } = useOrder();
  const filteredItems = meals.filter(item => activeCategory === "all" || category(item) === activeCategory);

  return (
    <section
      id="menu"
      className="scroll-mt-20 bg-[#faf6f0] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#b91c2e]">
              Cooked Fresh to Order
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1c1410] sm:text-5xl">
              Our Menu
            </h2>
            <p className="mt-3 max-w-xl text-base text-[#5c4a3e]">
              Customise your charcoal-grilled suya, golden masa, and chilled
              Northern drinks directly below. Every grill box is freshly seared
              to order with roasted-peanut yaji.
            </p>
          </div>

          {/* Category Filter Tabs */}
          <div
            role="group"
            aria-label="Menu categories"
            className="flex flex-wrap items-center gap-2"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat.id;
              const count =
                cat.id === "all"
                  ? meals.length
                  : meals.filter((i) => category(i) === cat.id).length;

              return (
                <button
                  key={cat.id}
                  type="button"

                  aria-pressed={active}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-[#1c1410] text-[#faf6f0] shadow-sm"
                      : "border border-[#e0d3c2] bg-white text-[#5c4a3e] hover:border-[#1c1410]/40 hover:text-[#1c1410]"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                      active
                        ? "bg-white/15 text-[#dfa447]"
                        : "bg-[#f2eae0] text-[#7a6759]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Menu Grid */}
        <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map(item => <MealCard key={item.id} item={item} />)}
          {loadError ? (
            <p role="alert">We couldn’t load the menu. <button className="underline" onClick={() => window.location.reload()}>Try again</button></p>
          ) : !hydrated ? <p role="status">Loading menu…</p> : !filteredItems.length && (
            <p>No meals available here right now.</p>
          )}
        </div>

        {/* Inline Order Prompt Banner when user has items */}
        {hydrated && itemCount > 0 && (
          <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#3d2e26] bg-[#16100c] px-6 py-5 text-[#faf6f0] shadow-lg sm:flex-row sm:px-8">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#b91c2e] text-white">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-lg font-semibold text-white">
                  {itemCount} {itemCount === 1 ? "item" : "items"} in your grill
                  box ·{" "}
                  <span className="text-[#dfa447] tabular-nums">
                    {formatGBP(subtotal)}
                  </span>
                </p>
                <p className="text-xs text-[#bba894]">
                  Ready to reserve your Cardiff pickup, delivery, or UK next-day
                  postage slot?
                </p>
              </div>
            </div>
            <div className="flex w-full items-center gap-3 sm:w-auto">
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="flex-1 rounded-full border border-[#3d2e26] bg-[#241a15] px-5 py-2.5 text-sm font-semibold text-[#faf6f0] transition-colors hover:border-[#dfa447] sm:flex-none cursor-pointer"
              >
                Review Box
              </button>
              <Link
                href="/book"
                className="flex-1 rounded-full bg-[#b91c2e] px-6 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#991627] sm:flex-none"
              >
                Choose Date &amp; Delivery →
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
