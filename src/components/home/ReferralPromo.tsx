"use client";

import Link from "next/link";
import { Gift } from "lucide-react";

export default function ReferralPromo() {
  return (
    <section className="rounded-2xl bg-[var(--tint-peach)] border border-[#D99B84]/25 p-6 flex flex-col justify-between">
      <div>
        <div className="w-10 h-10 rounded-xl bg-white/85 dark:bg-white/10 flex items-center justify-center mb-4 text-[#A84928] dark:text-[#E89B82]">
          <Gift className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
        </div>

        <h2 className="text-lg font-semibold text-[var(--text-primary)] tracking-[-0.015em] mb-2">
          Kanelijo referrals
        </h2>

        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-5">
          Know an owner with a room to list? Earn ₹5 for your first verified referral and ₹100 total at ten.
        </p>
      </div>

      <div>
        <Link
          href="/referral"
          className="inline-block text-sm font-semibold text-[var(--text-primary)] underline underline-offset-4 hover:text-[#B24B2B] transition-colors"
        >
          Join the referral program
        </Link>
      </div>
    </section>
  );
}
