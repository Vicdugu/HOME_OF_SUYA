import React from "react";
import Link from "next/link";
import { Check } from "lucide-react";

interface BookingStepperProps {
  currentStep: 1 | 2 | 3 | 4;
}

const STEPS = [
  { number: 1 as const, label: "Menu", href: "/#menu" },
  { number: 2 as const, label: "Date & Delivery", href: "/book" },
  { number: 3 as const, label: "Your Details", href: "/checkout" },
  { number: 4 as const, label: "Payment", href: "/payment" },
];

export function BookingStepper({ currentStep }: BookingStepperProps) {
  return (
    <nav
      aria-label="Order progress"
      className="border-b border-[#e5d9c8] bg-[#f2eae0]"
    >
      <div className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6 lg:px-8">
        <ol className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-6">
          {STEPS.map((step, index) => {
            const isCompleted = step.number < currentStep;
            const isCurrent = step.number === currentStep;
            const canClick = step.number < currentStep;

            const inner = (
              <span className="inline-flex items-center gap-2 text-xs font-semibold sm:text-sm">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    isCompleted
                      ? "bg-[#1f7a4c] text-white"
                      : isCurrent
                      ? "bg-[#b91c2e] text-white shadow-xs"
                      : "border border-[#cbbba8] bg-white text-[#7a6759]"
                  }`}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : step.number}
                </span>
                <span
                  className={
                    isCurrent
                      ? "text-[#1c1410]"
                      : isCompleted
                      ? "text-[#4b3c31]"
                      : "text-[#8a7768]"
                  }
                >
                  {step.label}
                </span>
              </span>
            );

            return (
              <li key={step.number} className="flex items-center gap-4 sm:gap-6">
                {canClick ? (
                  <Link
                    href={step.href}
                    className="rounded-full transition-opacity hover:opacity-80"
                  >
                    {inner}
                  </Link>
                ) : (
                  inner
                )}
                {index < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden h-px w-6 bg-[#cbbba8] sm:inline-block"
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
