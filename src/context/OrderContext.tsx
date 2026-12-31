"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { CartItem, DeliveryType, MealDTO } from "@/types";
import type { DeliverySettingsSnapshot } from "@/lib/delivery-settings";
import { getDeliveryFee } from "@/lib/delivery-pricing";
import { deliveryEnabled, mealPhoto, minimumOrder, money, priceLine } from "@/lib/storefront-cart";

export { fromDateString as parseLocalIsoDate, toDateString as toLocalIsoDate } from "@/lib/availability";
import { formatBookingDate } from "@/lib/availability";
export const formatDisplayDate = (date: string) => date ? formatBookingDate(date) : "Select a date";

interface Booking {
  dateIso: string;
  deliveryType: DeliveryType;
  timeSlotId: string;
  slotLabel: string;
}
interface Customer {
  fullName: string;
  whatsapp: string;
  email: string;
  addressLine: string;
  city: string;
  postcode: string;
  notes: string;
}
interface Promo {
  code: string;
  discount: number;
  label: string;
  subtotal: number;
}

const emptyBooking: Booking = { dateIso: "", deliveryType: "PICKUP", timeSlotId: "", slotLabel: "" };
const storageKey = "suya_storefront_basket_v2";

async function load<T>(path: string): Promise<T> {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) throw new Error("Store unavailable");
  return response.json();
}

function useStore() {
  const path = usePathname();
  const [meals, setMeals] = useState<MealDTO[]>([]);
  const [settings, setSettings] = useState<DeliverySettingsSnapshot | null>(null);
  const [lines, setLines] = useState<CartItem[]>([]);
  const [booking, setBooking] = useState<Booking>(emptyBooking);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [promoState, setPromo] = useState<Promo | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMessage, setToast] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([load<MealDTO[]>("/api/meals"), load<DeliverySettingsSnapshot>("/api/delivery-settings")])
      .then(([menu, config]) => {
        if (!active) return;
        if (!Array.isArray(menu) || !config) throw new Error("Invalid store data");
        setMeals(menu);
        setSettings(config);
        try {
          const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
          if (Array.isArray(saved?.lines)) {
            const restored = saved.lines.map((line: CartItem) =>
              priceLine(menu.find(meal => meal.id === line?.mealId), line)
            ).filter(Boolean);
            if (restored.length !== saved.lines.length) setToast("Unavailable items were removed");
            setLines(restored);
            if (restored.length && ["PICKUP", "CARDIFF", "POSTAGE"].includes(saved.booking?.deliveryType) &&
                deliveryEnabled(saved.booking.deliveryType, config)) {
              setBooking(saved.booking);
            }
          }
        } catch { /* Storage may be unavailable in private browsing. */ }
        setHydrated(true);
      }).catch(() => { if (active) setLoadError(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (lines.length) localStorage.setItem(storageKey, JSON.stringify({ lines, booking }));
      else localStorage.removeItem(storageKey);
    } catch { /* In-memory checkout still works. */ }
  }, [hydrated, lines, booking]);

  useEffect(() => { setCartOpen(false); setToast(""); }, [path]);
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToast(""), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  function addItem(line: CartItem) {
    setLines(previous => previous.some(item => item.cartItemId === line.cartItemId)
      ? previous.map(item => item.cartItemId === line.cartItemId ? { ...item, quantity: item.quantity + 1 } : item)
      : [...previous, line]);
    setToast("Added " + line.mealName + " to your order");
    setPromo(null);
  }

  function updateQuantity(key: string, delta: number | null) {
    setLines(previous => previous.map(item => item.cartItemId === key
      ? { ...item, quantity: delta === null ? 0 : item.quantity + delta } : item).filter(item => item.quantity > 0));
    setPromo(null);
  }

  const updateBooking = useCallback((change: Partial<Booking>) => {
    if (change.deliveryType) setCustomer(null);
    setBooking(previous => ({ ...previous, ...change }));
  }, []);

  const items = lines.map(line => ({
    ...line,
    key: line.cartItemId,
    name: line.mealName,
    image: mealPhoto(meals.find(meal => meal.id === line.mealId)!),
    details: line.selections.map(group => group.groupName + ": " + group.optionNames.join(", ")),
  }));
  const subtotal = money(lines.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0));
  const itemCount = lines.reduce((sum, item) => sum + item.quantity, 0);
  const promo = subtotal === promoState?.subtotal ? promoState : null;
  const discountAmount = promo?.discount ?? 0;
  const deliveryFee = settings && itemCount ? getDeliveryFee(booking.deliveryType, subtotal, settings) : 0;
  const total = money(subtotal + deliveryFee - discountAmount);
  const bookingReady = !!(settings && lines.length && booking.dateIso && booking.timeSlotId &&
    deliveryEnabled(booking.deliveryType, settings) && subtotal >= minimumOrder(booking.deliveryType, settings));

  async function applyPromoCode(code: string) {
    try {
      const res = await fetch("/api/promo/validate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) return { ok: false, message: data.message ?? "Invalid promo code" };
      setPromo({ code: data.code, label: data.message, discount: data.discount, subtotal });
      return { ok: true, message: data.message as string };
    } catch {
      return { ok: false, message: "Could not check that code. Please retry." };
    }
  }

  function clearOrder() {
    try { localStorage.removeItem(storageKey); } catch {}
    setLines([]);
    setBooking(emptyBooking);
    setCustomer(null);
    setPromo(null);
  }

  return {
    meals, settings, hydrated, loadError, lines, items, itemCount, subtotal, total,
    cartOpen, setCartOpen, addItem, updateQuantity, removeItem: (key: string) =>
      updateQuantity(key, null), toastMessage, dismissToast: () => setToast(""),
    booking, updateBooking, bookingReady, deliveryFee, customer, setCustomer,
    promo, discountAmount, applyPromoCode, removePromoCode: () => setPromo(null), clearOrder,
  };
}

const OrderContext = createContext<ReturnType<typeof useStore> | null>(null);

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const store = useStore();
  return <OrderContext.Provider value={store}>{children}</OrderContext.Provider>;
}

export function useOrder() {
  const order = useContext(OrderContext);
  if (!order) throw new Error("Missing order provider");
  return order;
}
