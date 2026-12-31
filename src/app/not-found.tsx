import React from "react";
import Link from "next/link";
import { Flame, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#faf6f0] px-4 py-20">
      <div className="max-w-md rounded-3xl border border-[#e5d9c8] bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#fbf0da] text-[#b91c2e]">
          <Flame className="h-7 w-7" />
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-[#a86f1c]">
          404 · Page Not Found
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#1c1410]">
          Off the grill?
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5c4a3e]">
          We couldn&apos;t find the page you were looking for. Head back to our
          menu to build a fresh Suya grill box.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/#menu"
            className="inline-flex items-center gap-2 rounded-full bg-[#b91c2e] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#991627]"
          >
            <span>Explore the Menu</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/contact"
            className="rounded-full border border-[#dfd2c0] px-5 py-3 text-sm font-semibold text-[#1c1410] transition-colors hover:bg-[#f2eae0]"
          >
            Catering Enquiry
          </Link>
        </div>
      </div>
    </main>
  );
}
