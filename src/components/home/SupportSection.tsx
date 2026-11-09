'use client'

import { useState } from 'react'
// Icons powered by Font Awesome Kit
import Link from 'next/link';

declare global {
    interface Window {
        Razorpay: any;
    }
}

export default function SupportSection() {
    const [isDonating, setIsDonating] = useState(false)
    const [donateSuccess, setDonateSuccess] = useState(false)

    const handleDonate = async (amount: number) => {
        setIsDonating(true)
        try {
            const orderRes = await fetch('/api/razorpay/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount, paymentFor: 'donation' }),
            })
            if (!orderRes.ok) throw new Error('Failed')
            const { orderId, keyId } = await orderRes.json()

            const options = {
                key: keyId,
                amount: amount * 100,
                currency: 'INR',
                name: 'Kanelijo',
                description: `Support Kanelijo — ₹${amount}`,
                order_id: orderId,
                handler: function () {
                    setDonateSuccess(true)
                    setIsDonating(false)
                },
                modal: { ondismiss: () => setIsDonating(false) },
                theme: { color: '#E05A38' },
            }
            const rzp = new window.Razorpay(options)
            rzp.on('payment.failed', () => setIsDonating(false))
            rzp.open()
        } catch {
            setIsDonating(false)
            alert('Something went wrong. Try again.')
        }
    }

    return (
        <section className="rounded-[40px] bg-[#141518] text-white p-8 sm:p-12 border border-white/10 relative overflow-hidden shadow-xl">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex-1 text-center md:text-left">
                    <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-[#E86043] mb-3">
                        <i className="fa-solid fa-heart text-xs text-[#E86043]" />
                        <span>Support Our Mission</span>
                    </div>

                    <h2 className="text-3xl sm:text-4xl font-serif text-white mb-3 font-normal tracking-tight">
                        Help us keep Kanelijo free.
                    </h2>

                    <p className="text-stone-300 text-sm md:text-base leading-relaxed mb-6 max-w-xl">
                        Our student engineering team works around the clock to keep listing and browsing 100% free with zero brokerage. A small contribution helps us maintain server speeds and in-person verification tours.
                    </p>

                    {donateSuccess ? (
                        <div className="inline-flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full px-5 py-2.5 text-emerald-300 font-bold text-sm">
                            <i className="fa-solid fa-circle-check text-sm text-emerald-400" />
                            <span>Thank you for fueling Kanelijo! 🎉</span>
                        </div>
                    ) : (
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                            {[29, 49, 99].map(amt => (
                                <button
                                    key={amt}
                                    onClick={() => handleDonate(amt)}
                                    disabled={isDonating}
                                    className="px-5 py-2.5 bg-white/10 hover:bg-white/15 text-white font-bold text-xs sm:text-sm rounded-full border border-white/15 transition-all disabled:opacity-50 active:scale-95"
                                >
                                    {isDonating ? <i className="fa-solid fa-circle-notch fa-spin text-sm" /> : `₹${amt}`}
                                </button>
                            ))}
                            <Link
                                href="/help"
                                className="px-6 py-2.5 bg-[#E05A38] hover:bg-[#d04a28] text-white font-bold text-xs sm:text-sm rounded-full transition-all shadow-md active:scale-95 flex items-center gap-2"
                            >
                                <i className="fa-solid fa-mug-hot text-xs" />
                                <span>Support Custom</span>
                            </Link>
                        </div>
                    )}
                </div>

                {/* Right stats */}
                <div className="flex-shrink-0 grid grid-cols-2 gap-3 w-full sm:w-auto">
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-5 text-center min-w-[130px]">
                        <div className="text-2xl font-serif text-white mb-1">0%</div>
                        <div className="text-[11px] font-medium text-stone-400">broker fees</div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-5 text-center min-w-[130px]">
                        <div className="text-2xl font-serif text-white mb-1">100%</div>
                        <div className="text-[11px] font-medium text-stone-400">student direct</div>
                    </div>
                </div>
            </div>
        </section>
    );
}
