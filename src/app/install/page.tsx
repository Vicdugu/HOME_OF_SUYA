"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Smartphone,
  Share,
  PlusSquare,
  MoreVertical,
  Download,
  CheckCircle2,
  Zap,
} from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const IOS_STEPS = [
  "Open www.homeofsuya.com in Safari on your iPhone or iPad.",
  "Tap the Share button at the bottom of the screen (square with an upward arrow).",
  "Scroll down the share sheet and tap \"Add to Home Screen\".",
  "Tap \"Add\" in the top right corner to place the Home of Suya icon on your home screen.",
];

const ANDROID_STEPS = [
  "Open www.homeofsuya.com in Google Chrome on your Android phone.",
  "Tap the three-dot menu icon (⋮) in the top right corner of Chrome.",
  "Select \"Add to Home screen\" or \"Install app\" from the menu.",
  "Confirm by tapping \"Install\" — Home of Suya will open like a native app in one tap.",
];

export default function InstallPage() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const installedHandler = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", installedHandler);
    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", installedHandler);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstalled(true);
    }
    setDeferredPrompt(null);
  };

  return (
    <main className="min-h-screen bg-[#faf6f0] pb-20">
      <section className="bg-[#120d0a] py-14 text-[#faf6f0] sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#dfa447] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Menu
          </Link>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#dfa447]/35 bg-[#231812] px-3.5 py-1 text-xs font-semibold text-[#f2ca7d]">
            <Smartphone className="h-3.5 w-3.5 text-[#df3b4e]" />
            No App Store Required
          </div>

          <h1 className="mt-4 font-display text-4xl font-semibold text-white sm:text-5xl">
            Install the Home of Suya App
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#d4c4b2]">
            Add Home of Suya to your phone&apos;s home screen to order smoky
            Suya, Masa, and chilled drinks in just a couple of taps. Works
            seamlessly on iPhone and Android with zero app-store downloads.
          </p>

          {installed ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1f7a4c] px-5 py-2.5 text-sm font-semibold text-white">
              <CheckCircle2 className="h-4 w-4" />
              <span>Home of Suya is installed on your device!</span>
            </div>
          ) : deferredPrompt ? (
            <button
              type="button"
              onClick={handleInstallClick}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#b91c2e] px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-[#991627] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Install Home of Suya Now</span>
            </button>
          ) : (
            <p className="mt-5 inline-flex items-center gap-2 text-xs text-[#bba894]">
              <Zap className="h-3.5 w-3.5 text-[#dfa447]" />
              Follow the quick 30-second guide below for your phone.
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {/* iOS Card */}
          <section className="rounded-3xl border border-[#e5d9c8] bg-white p-6 shadow-xs sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fbf0da] text-[#a86f1c]">
                <Share className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1c1410]">
                  iPhone &amp; iPad
                </h2>
                <p className="text-xs font-medium text-[#7a6759]">
                  Using Safari browser
                </p>
              </div>
            </div>

            <ol className="mt-6 space-y-4">
              {IOS_STEPS.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-[#4b3c31]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#b91c2e] text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex items-center gap-2 rounded-2xl bg-[#faf6f0] px-4 py-3 text-xs text-[#6d5b4e]">
              <PlusSquare className="h-4 w-4 shrink-0 text-[#a86f1c]" />
              <span>Look for the &ldquo;Add to Home Screen&rdquo; icon in Safari.</span>
            </div>
          </section>

          {/* Android Card */}
          <section className="rounded-3xl border border-[#e5d9c8] bg-white p-6 shadow-xs sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fbf0da] text-[#a86f1c]">
                <MoreVertical className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1c1410]">
                  Android
                </h2>
                <p className="text-xs font-medium text-[#7a6759]">
                  Using Google Chrome
                </p>
              </div>
            </div>

            <ol className="mt-6 space-y-4">
              {ANDROID_STEPS.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-[#4b3c31]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1c1410] text-xs font-bold text-[#dfa447]">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex items-center gap-2 rounded-2xl bg-[#faf6f0] px-4 py-3 text-xs text-[#6d5b4e]">
              <Download className="h-4 w-4 shrink-0 text-[#a86f1c]" />
              <span>Chrome may also show an automatic install banner at the bottom.</span>
            </div>
          </section>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/#menu"
            className="inline-flex items-center justify-center rounded-full bg-[#b91c2e] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#991627]"
          >
            Back to Menu &amp; Order Now
          </Link>
        </div>
      </div>
    </main>
  );
}
