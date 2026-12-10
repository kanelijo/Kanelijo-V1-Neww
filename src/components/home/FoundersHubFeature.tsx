"use client";

import Link from "next/link";
import { Search, ShieldCheck, CreditCard, ArrowRight, IndianRupee } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: Search,
    title: "Browse verified spaces",
    description: "Filter student rooms, PGs, and hostels near your campus by rent, room type, and area.",
    tint: "bg-[#FAF0E9] dark:bg-[#261D18] text-[#B24B2B] dark:text-[#E07A5B]",
  },
  {
    number: "02",
    icon: ShieldCheck,
    title: "Connect directly",
    description: "Review photos, nearby study spots, and talk directly with owners with zero brokerage.",
    tint: "bg-[#EEF3ED] dark:bg-[#1B231B] text-[#4B6B46] dark:text-[#81A97B]",
  },
  {
    number: "03",
    icon: CreditCard,
    title: "Confirm your stay",
    description: "Book online and pay your deposit securely through UPI, cards, or net banking.",
    tint: "bg-[#FAF0E9] dark:bg-[#261D18] text-[#B24B2B] dark:text-[#E07A5B]",
  },
] as const;

export default function HowItWorksSection() {
  return (
    <section className="rounded-2xl bg-[#FAF0E9] dark:bg-[#231B16] border border-[#D99B84]/30 p-6 sm:p-8 my-6">
      <div className="max-w-2xl mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-2">
          How Kanelijo Works
        </p>
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] mb-2">
          Find a room in three simple steps
        </h2>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          Clear photos, direct owner conversations, and straightforward booking without broker fees.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.number}
              className="bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[var(--border-subtle)] rounded-2xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${step.tint}`}>
                    <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                    {step.number}
                  </span>
                </div>

                <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-1.5">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 pt-5 border-t border-[#D99B84]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#4B6B46] dark:text-[#81A97B]" aria-hidden="true" />
            Verified listings
          </span>
          <span className="inline-flex items-center gap-1.5">
            <IndianRupee className="w-3.5 h-3.5 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
            Zero brokerage
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CreditCard className="w-3.5 h-3.5 text-[#4B6B46] dark:text-[#81A97B]" aria-hidden="true" />
            Secure payments
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/list-room"
            className="text-xs sm:text-sm font-semibold text-[#B24B2B] dark:text-[#E07A5B] hover:underline underline-offset-4"
          >
            List a room
          </Link>
          <Link
            href="/rooms"
            className="h-9 px-5 rounded-full bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <span>Browse rooms</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
