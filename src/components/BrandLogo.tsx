"use client";
import { useOrder } from "@/context/OrderContext";
import React from "react";

interface BrandLogoProps {
  variant?: "light" | "dark";
  showSubtitle?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = "light",
  showSubtitle = false,
  className = "",
}: BrandLogoProps) {
  const { settings } = useOrder();
  const isLightText = variant === "light";

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <span
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2b1512] via-[#1a0f0c] to-[#0f0907] ring-1 ring-[#dfa447]/60 shadow-md"
        aria-hidden="true"
      >
        {settings?.logoUrl ? <img src={settings.logoUrl} alt="" className="h-10 w-10 rounded-full object-contain" /> : <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-8 w-8"
        >
          {/* Outer subtle gold ring */}
          <circle
            cx="20"
            cy="20"
            r="17.5"
            stroke="#DFA447"
            strokeOpacity="0.45"
            strokeWidth="1"
            strokeDasharray="2.5 2.5"
          />
          {/* Crossed suya skewers */}
          <path
            d="M11 29L29 11"
            stroke="#DFA447"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M29 29L11 11"
            stroke="#DFA447"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Flame crest */}
          <path
            d="M20 7.5C22.4 11.2 26 14.3 26 19.3C26 23.1 23.3 26 20 26C16.7 26 14 23.1 14 19.3C14 16.5 15.6 13.7 17.5 11.8C17.3 13.7 18.2 14.9 19.3 15.4C18.9 12.6 19.2 9.9 20 7.5Z"
            fill="url(#suyaFlame)"
          />
          {/* Inner ember highlight */}
          <path
            d="M20 15.5C21.2 17.4 22.4 18.8 22.4 20.8C22.4 22.3 21.3 23.5 20 23.5C18.7 23.5 17.6 22.3 17.6 20.8C17.6 19.3 18.8 17.3 20 15.5Z"
            fill="#FDE6B5"
          />
          {/* Charcoal ember base */}
          <path
            d="M12.5 30.5H27.5"
            stroke="#C41E3A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient
              id="suyaFlame"
              x1="20"
              y1="7.5"
              x2="20"
              y2="26"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#F5B94C" />
              <stop offset="0.55" stopColor="#D93829" />
              <stop offset="1" stopColor="#991627" />
            </linearGradient>
          </defs>
        </svg>}
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-lg font-semibold tracking-tight sm:text-xl ${
            isLightText ? "text-[#FAF6F0]" : "text-[#1C1410]"
          }`}
        >
          Home of <span className="text-[#DFA447]">Suya</span>
        </span>
        {showSubtitle && (
          <span
            className={`mt-1 hidden min-[375px]:inline whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.15em] sm:text-[10px] sm:tracking-[0.2em] ${
              isLightText ? "text-[#D4C4B2]" : "text-[#6D5B4E]"
            }`}
          >
            Northern Nigerian BBQ
          </span>
        )}
      </span>
    </span>
  );
}
