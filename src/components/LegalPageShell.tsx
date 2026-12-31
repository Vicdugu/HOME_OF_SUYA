import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface LegalPageShellProps {
  eyebrow: string;
  title: string;
  lastUpdated: string;
  summary: string;
  children: React.ReactNode;
}

export function LegalPageShell({
  eyebrow,
  title,
  lastUpdated,
  summary,
  children,
}: LegalPageShellProps) {
  return (
    <main className="min-h-screen bg-[#faf6f0] pb-20">
      <section className="bg-[#120d0a] py-14 text-[#faf6f0] sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#dfa447] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-[#dfa447]">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-white sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#cab8a5] sm:text-base">
            {summary}
          </p>
          <p className="mt-4 inline-block rounded-full border border-[#3d2e26] bg-[#1c1410] px-3.5 py-1 text-xs font-medium text-[#d4c4b2]">
            Last updated: {lastUpdated}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 lg:px-8">
        <article className="space-y-8 overflow-x-auto break-words rounded-3xl border border-[#e5d9c8] bg-white p-6 text-sm leading-relaxed text-[#4b3c31] shadow-xs sm:p-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-[#1c1410] [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-[#1c1410] [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
          {children}

        </article>
      </div>
    </main>
  );
}
