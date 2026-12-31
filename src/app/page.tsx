import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Flame,
  ArrowRight,
  Clock,
  MapPin,
  Truck,
  Package,
  Sparkles,
  ChefHat,
  UtensilsCrossed,
  Smartphone,
  ShieldCheck,
} from "lucide-react";
import { DeliveryBadge, MenuSection } from "@/components/MenuSection";
import { BUSINESS, DELIVERY_OPTIONS } from "@/lib/business";

const ORDER_STEPS = [
  {
    step: "01",
    title: "Build your grill box",
    text: "Pick your Suya size, included Masa or roasted corn, veggies, and chilled Northern drinks.",
  },
  {
    step: "02",
    title: "Choose date & delivery",
    text: "Reserve a free Cardiff pickup, doorstep CF delivery, or Evri UK next-day postage slot.",
  },
  {
    step: "03",
    title: "Enter your details",
    text: "Share your WhatsApp number for live kitchen updates plus any spice or allergy notes.",
  },
  {
    step: "04",
    title: "Pay securely with SumUp",
    text: "Complete your payment and track your order with your booking reference.",
  },
];

const CRAFT_PILLARS = [
  {
    icon: Flame,
    title: "Open-Flame Charcoal Sear",
    body: "Every cut of lamb, beef, and chicken is seared over glowing coals for unmistakable street-grill smokiness without drying out the meat.",
  },
  {
    icon: Sparkles,
    title: "House-Blended Roasted Yaji",
    body: "Richly toasted groundnuts pounded with dried red pepper, fragrant ginger, cloves, and warm Northern spices for layered heat and crunch.",
  },
  {
    icon: UtensilsCrossed,
    title: "Masa, Crunch & Chilled Drinks",
    body: "Balanced with crisp sliced red onions, fresh cabbage, lacy fermented rice Masa, sweet charred corn, and small-batch Zobo, Fura & Kunu Aya.",
  },
];

export default function HomePage() {
  return (
    <main>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#120d0a] text-[#faf6f0]">
        {/* Atmospheric ember glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 -top-24 h-[520px] w-[520px] rounded-full bg-[#b91c2e]/25 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 right-0 h-[440px] w-[440px] rounded-full bg-[#c88a2e]/20 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="ember-grain pointer-events-none absolute inset-0 opacity-60"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8 lg:pb-28 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Editorial Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#dfa447]/35 bg-[#231812]/90 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#f2ca7d]">
                <Flame className="h-3.5 w-3.5 text-[#df3b4e]" />
                <span>Fresh off the charcoal grill · Cardiff &amp; UK-Wide</span>
              </div>

              <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-[64px]">
                Home of Suya
                <span className="mt-1 block font-normal italic text-[#dfa447]">
                  fire, spice &amp; crunch.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#d7c8b8] sm:text-lg">
                Authentic Northern Nigerian barbecue built around smoky
                charcoal-grilled meat, toasted peanut yaji heat, the crisp bite
                of fresh red onions and cabbage, lacy golden Masa, and chilled
                heritage drinks.
              </p>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#menu"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#b91c2e] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#b91c2e]/25 transition-all hover:bg-[#991627] active:scale-[0.98] sm:text-base"
                >
                  <span>Explore the Menu</span>
                  <ArrowRight className="h-4 w-4" />
                </a>

                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#dfa447]/45 bg-[#1e1510]/90 px-7 py-3.5 text-sm font-semibold text-[#faf6f0] transition-colors hover:border-[#dfa447] hover:bg-[#2a1d16] sm:text-base"
                >
                  <ChefHat className="h-4 w-4 text-[#dfa447]" />
                  <span>Catering &amp; Events</span>
                </Link>
              </div>

              {/* Service Trust Row */}
              <dl className="mt-10 grid max-w-xl grid-cols-1 gap-4 border-t border-[#2d211a] pt-7 sm:grid-cols-3">
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#dfa447]" />
                  <div>
                    <dt className="text-xs font-semibold text-white">
                      Grill schedule
                    </dt>
                    <dd className="mt-0.5 text-xs text-[#ab9784]">
                      Same-day by 6:00 PM
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#dfa447]" />
                  <div>
                    <dt className="text-xs font-semibold text-white">
                      Cardiff Kitchen
                    </dt>
                    <dd className="mt-0.5 text-xs text-[#ab9784]">
                      Free Pickup · Local Delivery
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Package className="mt-0.5 h-4 w-4 shrink-0 text-[#dfa447]" />
                  <div>
                    <dt className="text-xs font-semibold text-white">
                      UK Next-Day
                    </dt>
                    <dd className="mt-0.5 text-xs text-[#ab9784]">
                      Evri chilled mainland postage
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            {/* Editorial Visual Showcase (Real Home of Suya Photography) */}
            <div className="relative lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Main featured platter photo */}
                <div className="relative aspect-[4/4.3] overflow-hidden rounded-[2rem] border border-[#3d2e26] bg-[#1c1410] shadow-2xl">
                  <Image
                    src="/images/beef-suya.jpg"
                    alt="Home of Suya charcoal-grilled Beef Suya platter with golden Masa, fresh red onions, cabbage, and tomatoes"
                    fill
                    preload
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120d0a]/85 via-transparent to-[#120d0a]/15" />

                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full bg-[#b91c2e] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                        House Favourite
                      </span>
                      <p className="mt-1.5 font-display text-xl font-semibold text-white">
                        Smoky Suya &amp; Golden Masa
                      </p>
                      <p className="text-xs text-[#e0d2c2]">
                        Lamb, Beef &amp; Chicken
                      </p>
                    </div>
                  </div>
                </div>

                {/* Inset floating Lamb Suya skewer detail card */}
                <div className="mt-4 flex items-center gap-3.5 rounded-2xl border border-[#3d2e26] bg-[#1a120e]/95 p-3 shadow-xl backdrop-blur-md sm:absolute sm:-left-10 sm:top-8 sm:mt-0 sm:max-w-[235px]">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#4a372d]">
                    <Image
                      src="/images/lamb-suya.jpg"
                      alt="Charcoal-grilled Lamb Suya skewers coated in yaji spice"
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#dfa447]">
                      Authentic Yaji
                    </p>
                    <p className="font-display text-sm font-semibold text-white">
                      Charcoal Lamb Suya
                    </p>
                    <p className="text-xs text-[#bba894]">
                      Toasted peanut spice
                    </p>
                  </div>
                </div>

                {/* Floating chilled drinks tag */}
                <div className="hidden items-center gap-2 rounded-full border border-[#dfa447]/35 bg-[#1a120e]/95 px-3.5 py-2 text-xs font-semibold text-[#f2eae0] shadow-xl backdrop-blur-md sm:absolute sm:-right-4 sm:bottom-24 sm:inline-flex">
                  <span className="h-2 w-2 rounded-full bg-[#4ade80]" />
                  <span>Zobo · Fura · Kunu Aya</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-STEP ORDERING JOURNEY */}
      <section
        id="how-it-works"
        className="scroll-mt-20 border-y border-[#e5d9c8] bg-[#f2eae0] py-12 sm:py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ORDER_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex items-start gap-4 rounded-2xl border border-[#e5d9c8]/80 bg-[#faf6f0]/80 p-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#b91c2e] font-display text-sm font-bold text-white shadow-xs">
                  {item.step}
                </span>
                <div>
                  <h2 className="font-display text-base font-semibold text-[#1c1410]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#5c4a3e]">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE MENU SECTION */}
      <MenuSection />

      {/* HERITAGE & CRAFT STORY SECTION */}
      <section className="relative overflow-hidden bg-[#120d0a] py-20 text-[#faf6f0] sm:py-24">
        <div
          aria-hidden="true"
          className="ember-grain pointer-events-none absolute inset-0 opacity-45"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#dfa447]">
                A Genuine Taste of Home
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-white sm:text-5xl">
                Northern Nigerian Suya, crafted without shortcuts.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#cab8a5]">
                Rooted in Northern Nigerian grill traditions, every order from
                our Cardiff kitchen balances deep woodsmoke, nutty toasted yaji
                heat, and cooling fresh accompaniments.
              </p>

              <div className="mt-8 space-y-6">
                {CRAFT_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div key={pillar.title} className="flex items-start gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#3d2e26] bg-[#1e1510] text-[#dfa447]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-semibold text-white">
                          {pillar.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-[#b8a592]">
                          {pillar.body}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Dual craft imagery */}
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:col-span-6">
              <div className="space-y-4 sm:space-y-6">
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-[#3d2e26] bg-[#1c1410]">
                  <Image
                    src="/images/masa-sauce.jpg"
                    alt="Freshly griddled golden Northern Nigerian Masa rice cakes"
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="rounded-2xl border border-[#3d2e26] bg-[#1b130e] p-4">
                  <p className="font-display text-lg font-semibold text-[#dfa447]">
                    100% Freshly Grilled
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#bba894]">
                    Every slot is batch-capped so your Suya comes straight off
                    the fire at peak flavour.
                  </p>
                </div>
              </div>

              <div className="space-y-4 pt-8 sm:space-y-6">
                <div className="rounded-2xl border border-[#3d2e26] bg-[#1b130e] p-4">
                  <p className="font-display text-lg font-semibold text-white">
                    Small-Batch Drinks
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#bba894]">
                    Chilled Zobo, creamy Fura, sweet Kunu Aya &amp; fresh Ginger
                    made in-house.
                  </p>
                </div>
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-[#3d2e26] bg-[#1c1410]">
                  <Image
                    src="/images/northern-drinks.jpg"
                    alt="Chilled bottles of Zobo, Fura, Kunu Aya, and Ginger drink"
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DELIVERY & POSTAGE EXPLAINER */}
      <section
        id="delivery"
        className="scroll-mt-20 bg-[#faf6f0] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#b91c2e]">
              Cardiff &amp; Across Britain
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1c1410] sm:text-5xl">
              Three easy ways to enjoy Home of Suya
            </h2>
            <p className="mt-3 text-base text-[#5c4a3e]">
              Whether you&apos;re around the corner in Cardiff or ordering from
              anywhere on the UK mainland, we pack every grill box with care.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {DELIVERY_OPTIONS.map((option) => {
              const Icon =
                option.id === "PICKUP"
                  ? MapPin
                  : option.id === "CARDIFF"
                  ? Truck
                  : Package;
              return (
                <div
                  key={option.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#e5d9c8] bg-white p-7 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fbf0da] text-[#a86f1c]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full bg-[#1c1410] px-3.5 py-1 text-xs font-bold text-[#dfa447]">
                        <DeliveryBadge type={option.id} />
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-semibold text-[#1c1410]">
                      {option.label}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#5c4a3e]">
                      {option.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-2 border-t border-[#f0e6d8] pt-4 text-xs font-semibold text-[#7c4d0f]">
                    <Clock className="h-4 w-4 text-[#a86f1c]" />
                    <span>{option.leadTimeNote}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-2xl border border-[#e5d9c8] bg-[#f2eae0] px-6 py-4 text-xs font-medium text-[#5c4a3e]">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#1f7a4c]" />
              Check live dates and times when booking
            </span>
            <span className="inline-flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-[#b91c2e]" />
              WhatsApp &amp; email confirmation updates on every booking
            </span>
          </div>
        </div>
      </section>

      {/* CATERING & APP INSTALL CTA BAND */}
      <section className="bg-[#faf6f0] pb-20 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-[#23110e] via-[#170d0a] to-[#120d0a] px-7 py-12 text-[#faf6f0] shadow-2xl sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#b91c2e]/30 blur-[90px]"
            />
            <div className="relative grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#dfa447]">
                  Hosting a Party or Celebration?
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
                  Bring charcoal-grilled Suya trays &amp; Masa to your event.
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#d4c4b2] sm:text-base">
                  From birthdays, weddings, and housewarmings to office lunches,
                  we prepare generous bulk trays, delivered catering, and
                  full-service spreads tailored to your guest count and budget.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#b91c2e] px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-[#991627]"
                >
                  <span>Request Catering Quote</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/install"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#4a372d] bg-[#1e1510] px-5 py-3.5 text-sm font-semibold text-[#f2eae0] transition-colors hover:border-[#dfa447]"
                >
                  <Smartphone className="h-4 w-4 text-[#dfa447]" />
                  <span>Install App</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Direct contact strip */}
          <p className="mt-6 text-center text-xs text-[#7a6759]">
            Questions about allergens or a same-day order? Call us on{" "}
            <a
              href={BUSINESS.phoneHref}
              className="font-semibold text-[#1c1410] underline decoration-[#c88a2e] underline-offset-2"
            >
              {BUSINESS.phoneDisplay}
            </a>{" "}
            or email{" "}
            <a
              href={BUSINESS.emailHref}
              className="font-semibold text-[#1c1410] underline decoration-[#c88a2e] underline-offset-2"
            >
              {BUSINESS.email}
            </a>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
