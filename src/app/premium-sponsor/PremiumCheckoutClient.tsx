'use client';

import { useState } from 'react';
import { IndianRupee, ShieldCheck, Zap, Loader2, CheckCircle2, CreditCard } from 'lucide-react';

declare global {
    interface Window {
        Razorpay: any;
    }
}

export default function PremiumCheckoutClient({ type, amount, userId }: { type: 'library' | 'shop', amount: number, userId: string }) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [error, setError] = useState('');

    const label = type === 'library' ? 'Library' : 'Shop'
    const paymentFor = type === 'library' ? 'premium_library' : 'premium_shop'

    const handlePayment = async () => {
        setIsProcessing(true)
        setError('')

        try {
            const orderRes = await fetch('/api/razorpay/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount, paymentFor }),
            })

            if (!orderRes.ok) {
                const err = await orderRes.json()
                throw new Error(err.error || 'Failed to create order')
            }

            const { orderId, keyId } = await orderRes.json()

            const options = {
                key: keyId,
                amount: amount * 100,
                currency: 'INR',
                name: 'Kanelijo',
                description: `${label} Sponsorship — Lifetime`,
                order_id: orderId,
                handler: async function (response: any) {
                    try {
                        const verifyRes = await fetch('/api/razorpay/verify-payment', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                paymentFor,
                            }),
                        })

                        const result = await verifyRes.json()
                        if (result.success) {
                            setPaymentSuccess(true)
                            setTimeout(() => {
                                window.location.reload()
                            }, 3000)
                        } else {
                            setError(result.error || 'Payment verification failed')
                        }
                    } catch (verifyErr) {
                        setError('Payment was received but verification failed. Contact support.')
                    }
                    setIsProcessing(false)
                },
                modal: {
                    ondismiss: function () {
                        setIsProcessing(false)
                    }
                },
                prefill: {},
                theme: {
                    color: '#B24B2B',
                },
                notes: {
                    paymentFor,
                },
            }

            const rzp = new window.Razorpay(options)
            rzp.on('payment.failed', function (response: any) {
                setError(response.error?.description || 'Payment failed. Please try again.')
                setIsProcessing(false)
            })
            rzp.open()
        } catch (err: any) {
            setError(err.message || 'Something went wrong')
            setIsProcessing(false)
        }
    }

    if (paymentSuccess) {
        return (
            <div className="bg-[var(--bg-surface)] p-8 rounded-2xl border border-[#B5C8B2]/45 text-center">
                <div className="w-14 h-14 bg-[var(--tint-sage)] border border-[#B5C8B2]/45 flex items-center justify-center rounded-xl mx-auto mb-5">
                    <CheckCircle2 className="w-7 h-7 text-[#4B6B46] dark:text-[#8FB888]" aria-hidden="true" />
                </div>
                <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">
                    Payment successful
                </h2>
                <p className="text-[var(--text-secondary)] text-sm mb-4 leading-relaxed">
                    Your {label} is now sponsored. A confirmation email has been sent.
                </p>
                <p className="text-xs text-[var(--text-secondary)] font-medium">Refreshing page...</p>
            </div>
        )
    }

    return (
        <div className="bg-[var(--bg-surface)] p-7 sm:p-8 rounded-2xl border border-[var(--border-subtle)]">
            <div className="rounded-xl bg-[var(--tint-peach)] border border-[#D99B84]/30 p-6 text-center mb-6">
                <p className="text-[var(--text-secondary)] font-semibold uppercase tracking-wider text-[11px] mb-2">
                    One-Time Fee
                </p>
                <h2 className="text-5xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] flex items-center justify-center gap-0.5 tabular-nums">
                    <IndianRupee className="w-9 h-9 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                    <span>{amount}</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-2">
                    Checkout via Razorpay
                </p>
            </div>

            {error && (
                <div className="mb-4 p-3 bg-[#FDF2F2] dark:bg-[#2A1717] border border-[#E6B8B8] dark:border-[#633232] rounded-xl text-center">
                    <p className="text-xs font-medium text-[#B43B3B] dark:text-[#F28B82]">{error}</p>
                </div>
            )}

            <button
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full rounded-full bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF] font-medium py-3.5 px-6 transition-colors text-sm flex items-center justify-center gap-2 mb-5 disabled:opacity-60 disabled:cursor-not-allowed tabular-nums"
            >
                {isProcessing ? (
                    <><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Processing...</>
                ) : (
                    <><Zap className="w-4 h-4" aria-hidden="true" /> Pay ₹{amount} Now</>
                )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[var(--text-secondary)] font-medium">
                <ShieldCheck className="w-4 h-4 text-[#4B6B46] dark:text-[#8FB888]" aria-hidden="true" />
                <span>UPI • Cards • Net Banking</span>
            </div>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-[var(--text-secondary)] opacity-75">
                <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="text-[10px] uppercase tracking-wider font-semibold">Secured by Razorpay</span>
            </div>
        </div>
    );
}
