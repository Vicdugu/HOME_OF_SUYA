"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, SlidersHorizontal, X } from "lucide-react";

import { useCookieConsent } from "@/hooks/useCookieConsent";
import { getCookiePreferences } from "@/lib/cookies";

export function CookieSettings() {
  return (
    <button className="rounded-full bg-[#991627] px-5 py-3 font-semibold text-white"
      onClick={() => window.dispatchEvent(new Event("openCookieSettings"))}>
      Change cookie preferences
    </button>
  );
}

export function CookieBanner() {
  const { showBanner, updatePreferences } = useCookieConsent();
  const [customizing, setCustomizing] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [preferences, setPreferences] = useState(false);

  useEffect(() => {
    function openSettings() {
      const current = getCookiePreferences();
      setAnalytics(current.analytics);
      setMarketing(current.marketing);
      setPreferences(current.preferences);
      setCustomizing(true);
    }
    window.addEventListener("openCookieSettings", openSettings);
    return () => window.removeEventListener("openCookieSettings", openSettings);
  }, []);

  function saveConsent(next: { analytics: boolean; marketing: boolean; preferences: boolean }) {
    updatePreferences(next);
    setCustomizing(false);
  }

  if (!showBanner && !customizing) return null;

  return (
    <div
      role="region"
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-4 z-50 max-h-[85dvh] overflow-y-auto rounded-2xl border border-[#3d2e26] bg-[#16100c]/95 p-4 text-[#f2eae0] shadow-2xl backdrop-blur-md sm:left-auto sm:right-5 sm:max-w-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2a1f19] text-[#dfa447]">
            <Cookie className="h-4 w-4" />
          </span>
          <h2 className="font-display text-base font-semibold text-white">
            Cookie Preferences
          </h2>
        </div>
        <button
          type="button"
          onClick={() =>
            saveConsent({ analytics: false, marketing: false, preferences: false })
          }
          aria-label="Reject non-essential cookies"
          className="rounded-full p-1 text-[#9c8976] hover:bg-[#2a1f19] hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[#cab8a5]">
        We use essential storage to save your basket and booking choices,
        plus optional cookies to improve site performance. Read our{" "}
        <Link
          href="/cookie-policy"
          className="underline decoration-[#dfa447]/60 underline-offset-2 hover:text-[#dfa447]"
        >
          Cookie Policy
        </Link>
        .
      </p>

      {customizing && (
        <div className="mt-4 space-y-2.5 rounded-xl border border-[#2a1f19] bg-[#120d0a] p-3.5 text-xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-white">Essential Cookies</p>
              <p className="text-[#9c8976]">
                Required for basket, delivery slots, and checkout security.
              </p>
            </div>
            <span className="rounded-full bg-[#2a1f19] px-2.5 py-0.5 text-[11px] font-semibold text-[#dfa447]">
              Always On
            </span>
          </div>

          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="font-semibold text-white">Analytics</p>
              <p className="text-[#9c8976]">
                Helps us understand popular dishes and page performance.
              </p>
            </div>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="h-4 w-4 accent-[#c41e3a]"
            />
          </label>

          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="font-semibold text-white">Preferences</p>
              <p className="text-[#9c8976]">
                Remembers your preferred delivery option.
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences}
              onChange={(e) => setPreferences(e.target.checked)}
              className="h-4 w-4 accent-[#c41e3a]"
            />
          </label>

          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="font-semibold text-white">Marketing</p>
              <p className="text-[#9c8976]">
                Measures promotional campaign effectiveness.
              </p>
            </div>
            <input
              type="checkbox"
              checked={marketing}
              onChange={(e) => setMarketing(e.target.checked)}
              className="h-4 w-4 accent-[#c41e3a]"
            />
          </label>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() =>
            saveConsent({ analytics: true, marketing: true, preferences: true })
          }
          className="rounded-full bg-[#b91c2e] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#991627] cursor-pointer"
        >
          Accept All
        </button>
        <button
          type="button"
          onClick={() =>
            saveConsent({ analytics: false, marketing: false, preferences: false })
          }
          className="rounded-full border border-[#3d2e26] bg-[#1c1410] px-4 py-2 text-xs font-semibold text-[#f2eae0] transition-colors hover:border-[#dfa447] cursor-pointer"
        >
          Reject All
        </button>
        {customizing ? (
          <button
            type="button"
            onClick={() =>
              saveConsent({ analytics, marketing, preferences })
            }
            className="rounded-full border border-[#dfa447]/60 px-4 py-2 text-xs font-semibold text-[#dfa447] transition-colors hover:bg-[#dfa447]/10 cursor-pointer"
          >
            Save Choices
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCustomizing(true)}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[#cab8a5] transition-colors hover:text-white cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Customize
          </button>
        )}
      </div>
    </div>
  );
}
