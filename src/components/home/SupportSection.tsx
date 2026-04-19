'use client'

import { useState } from 'react'
import { Heart, Coffee, Loader2, CheckCircle2, Sparkles, Shield } from "lucide-react";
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
                theme: { color: '#E83A30' },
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
        <section className="py-16 border-t border-gray-100">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="rounded-[2rem] bg-gradient-to-br from-gray-900 via-gray-900 to-black overflow-hidden border border-white/5 relative">
                    {/* Ambient glow */}
                    <div className="absolute top-0 right-0 w-72 h-72 bg-[#E83A30] rounded-full blur-[100px] opacity-10 -mr-36 -mt-36"></div>

                    <div className="px-8 md:px-12 py-10 flex flex-col md:flex-row items-center gap-8">
                        <div className="flex-1 text-center md:text-left">
                            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-orange-400 mb-4">
                                <Heart className="w-3.5 h-3.5" />
                                Support Our Mission
                            </div>
                            <h2 className="text-2xl md:text-3xl font-black text-white mb-3 tracking-tight">
                                Help Us Keep Kanelijo Free.
                            </h2>
                            <p className="text-base text-gray-400 leading-relaxed mb-6">
                                Our team works hard to keep platform costs extremely low for everyone. If we helped you, consider a small donation to keep our servers running!
                            </p>

                            {donateSuccess ? (
                                <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 rounded-xl px-5 py-3">
                                    <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
                                    <span className="text-green-300 font-bold text-sm">Thank you for your support! 🎉</span>
                                </div>
                            ) : (
                                <div className="flex flex-wrap gap-2">
                                    {[29, 49, 99].map(amt => (
                                        <button
                                            key={amt}
                                            onClick={() => handleDonate(amt)}
                                            disabled={isDonating}
                                            className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-xl border border-white/10 transition-all disabled:opacity-50"
                                        >
                                            {isDonating ? <Loader2 className="w-4 h-4 animate-spin" /> : `₹${amt}`}
                                        </button>
                                    ))}
                                    <Link
                                        href="/help"
                                        className="px-5 py-2.5 bg-gradient-to-r from-[#E83A30] to-orange-500 text-white font-bold text-sm rounded-xl transition-all hover:opacity-90 flex items-center gap-2"
                                    >
                                        <Coffee className="w-4 h-4" /> More Options
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Right: Stats badges instead of QR */}
                        <div className="flex-shrink-0 grid grid-cols-2 gap-3">
                            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                                <Sparkles className="w-5 h-5 text-yellow-400 mx-auto mb-1.5" />
                                <p className="text-lg font-black text-white">Free</p>
                                <p className="text-[10px] text-gray-500 font-medium">For Students</p>
                            </div>
                            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                                <Shield className="w-5 h-5 text-green-400 mx-auto mb-1.5" />
                                <p className="text-lg font-black text-white">Secure</p>
                                <p className="text-[10px] text-gray-500 font-medium">Razorpay</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
