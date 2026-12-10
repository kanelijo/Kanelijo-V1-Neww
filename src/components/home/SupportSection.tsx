"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Heart, Loader2 } from "lucide-react";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function SupportSection() {
  const [showOptions, setShowOptions] = useState(false);
  const [isDonating, setIsDonating] = useState(false);
  const [donateSuccess, setDonateSuccess] = useState(false);

  const handleDonate = async (amount: number) => {
    setIsDonating(true);
    try {
      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, paymentFor: "donation" }),
      });
      if (!orderRes.ok) throw new Error("Failed");
      const { orderId, keyId } = await orderRes.json();

      const options = {
        key: keyId,
        amount: amount * 100,
        currency: "INR",
        name: "Kanelijo",
        description: `Support Kanelijo — ₹${amount}`,
        order_id: orderId,
        handler: function () {
          setDonateSuccess(true);
          setIsDonating(false);
        },
        modal: { ondismiss: () => setIsDonating(false) },
        theme: { color: "#B24B2B" },
      };
      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", () => setIsDonating(false));
      rzp.open();
    } catch {
      setIsDonating(false);
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <section className="rounded-2xl bg-[var(--tint-sage)] border border-[#B5C8B2]/35 p-6 flex flex-col justify-between">
      <div>
        <div className="w-10 h-10 rounded-xl bg-white/85 dark:bg-white/10 flex items-center justify-center mb-4 text-[#4B6B46] dark:text-[#8FB888]">
          <Heart className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
        </div>

        <h2 className="text-lg font-semibold text-[var(--text-primary)] tracking-[-0.015em] mb-2">
          Support Kanelijo
        </h2>

        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-5">
          Help our student team cover hosting and in-person room checks. Contributions start at ₹29.
        </p>
      </div>

      <div>
        {donateSuccess ? (
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#4B6B46] dark:text-[#8FB888]">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Thank you for supporting Kanelijo.</span>
          </div>
        ) : showOptions ? (
          <div className="flex flex-wrap items-center gap-2">
            {[29, 49, 99].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => handleDonate(amt)}
                disabled={isDonating}
                className="h-8 px-3.5 rounded-full bg-[#1A1A1A] dark:bg-[#F5F4F0] text-white dark:text-[#121210] text-xs font-semibold tabular-nums hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isDonating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  `₹${amt}`
                )}
              </button>
            ))}
            <Link
              href="/help"
              className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4 ml-1"
            >
              More options
            </Link>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowOptions(true)}
            className="text-sm font-semibold text-[var(--text-primary)] underline underline-offset-4 hover:text-[#4B6B46] transition-colors"
          >
            Support the team
          </button>
        )}
      </div>
    </section>
  );
}
