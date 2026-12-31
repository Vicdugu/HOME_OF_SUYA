import type { DeliveryType } from "@/types";

export const BUSINESS = {
  name: "Home of Suya",
  shortName: "Home of Suya",
  tagline: "Layered with fire, spice and crunchy flavours",
  description:
    "Authentic Northern Nigerian charcoal barbecue built around smoky yaji-spiced meat, crisp red onions and cabbage, golden masa, and chilled traditional drinks. Pickup, Cardiff delivery, and UK-wide next-day postage.",
  email: "homeofsuya@gmail.com",
  phoneDisplay: "0746 7767223",
  phoneHref: "tel:+447467767223",
  emailHref: "mailto:homeofsuya@gmail.com",
  whatsappDisplay: "+44 7467 767223",
  location: "Cardiff, United Kingdom",
  serviceArea: "Cardiff & UK Mainland Nationwide",
  currency: "£",
  cookingDaysSummary: "Check available dates when booking",
  sameDayCutoffHour: 18, // 6:00 PM
  sameDayCutoffLabel: "6:00 PM",
  copyrightYear: new Date().getFullYear(),
} as const;

export const DELIVERY_OPTIONS = [
  {
    id: "PICKUP",
    label: "Cardiff Pickup",
    shortLabel: "Pickup",
    leadTimeNote: "Same-day orders before 6:00 PM",
    description: "Collect your order fresh from the grill in Cardiff. We’ll share the collection details with your booking confirmation.",
    requiresAddress: false,
  },
  {
    id: "CARDIFF",
    label: "Cardiff Delivery",
    shortLabel: "Cardiff Delivery",
    leadTimeNote: "Same-day CF orders before 6:00 PM",
    description: "Get your order delivered warm to your doorstep in Cardiff. Choose an available delivery time when booking.",
    requiresAddress: true,
  },
  {
    id: "POSTAGE",
    label: "UK Nationwide Postage",
    shortLabel: "UK Postage",
    leadTimeNote: "Requires advance notice",
    description: "Chilled, sealed and dispatched via Evri Next-Day across mainland UK. Sunday postage orders dispatch Monday.",
    requiresAddress: true,
  },
] as const satisfies ReadonlyArray<{
  id: DeliveryType;
  label: string;
  shortLabel: string;
  leadTimeNote: string;
  description: string;
  requiresAddress: boolean;
}>;

export function formatGBP(amount: number): string {
  return `£${amount.toFixed(2)}`;
}
