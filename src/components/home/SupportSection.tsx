"use client";

import { useState } from "react";
import { CheckCircle2, Coffee, Heart, Loader2 } from "lucide-react";
import { PillButton, PillLink } from "@/components/ui/PillButton";

declare global {
    interface Window {
        Razorpay: any;
    }
}

export default function SupportSection() {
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
                theme: { color: "#FF9F0A" },
            };
            const rzp = new window.Razorpay(options);
            rzp.on("payment.failed", () => setIsDonating(false));
            rzp.open();
        } catch {
            setIsDonating(false);
            alert("Something went wrong. Try again.");
        }
    };

    return (
        <section className="rounded-[24px] bg-[#0B0B0F] text-[#F5F5F7] p-8 sm:p-12 border border-white/10 relative overflow-hidden shadow-[0_24px_60px_-16px_rgba(0,0,0,0.72)]">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex-1 text-center md:text-left">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FFB340] mb-3">
                        <Heart className="h-3.5 w-3.5 text-[#FF375F]" aria-hidden="true" />
                        <span>Support Our Mission</span>
                    </div>

                    <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-white mb-3">
                        Help us keep Kanelijo{" "}
                        <span className="mango-text-gradient">100% free.</span>
                    </h2>

                    <p className="text-[#A1A1A6] text-sm md:text-base leading-relaxed mb-6 max-w-xl">
                        Our student engineering team works around the clock to keep listing and browsing free with zero brokerage. A small contribution helps maintain fast servers and verified property tours.
                    </p>

                    {donateSuccess ? (
                        <div className="inline-flex items-center gap-2.5 bg-[#30D158]/10 border border-[#30D158]/30 rounded-full px-5 py-2.5 text-[#30D158] font-semibold text-sm">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>Thank you for fueling Kanelijo!</span>
                        </div>
                    ) : (
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                            {[29, 49, 99].map((amt) => (
                                <PillButton
                                    key={amt}
                                    onClick={() => handleDonate(amt)}
                                    disabled={isDonating}
                                    variant="outline"
                                    size="sm"
                                    className="border-white/20 text-white hover:bg-white/10 tabular-nums h-9 px-4"
                                >
                                    {isDonating ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                    ) : (
                                        `₹${amt}`
                                    )}
                                </PillButton>
                            ))}
                            <PillLink href="/help" variant="mango" size="sm" className="h-9 px-5">
                                <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Support Custom</span>
                            </PillLink>
                        </div>
                    )}
                </div>

                <div className="flex-shrink-0 grid grid-cols-2 gap-3 w-full sm:w-auto">
                    <div className="bg-[#15151A]/90 border border-white/10 rounded-xl p-5 text-center min-w-[130px]">
                        <div className="text-2xl font-semibold text-white tabular-nums mb-1">0%</div>
                        <div className="text-[11px] font-medium text-[#98989F]">broker fees</div>
                    </div>
                    <div className="bg-[#15151A]/90 border border-white/10 rounded-xl p-5 text-center min-w-[130px]">
                        <div className="text-2xl font-semibold text-[#30D158] tabular-nums mb-1">100%</div>
                        <div className="text-[11px] font-medium text-[#98989F]">student direct</div>
                    </div>
                </div>
            </div>
        </section>
    );
}
