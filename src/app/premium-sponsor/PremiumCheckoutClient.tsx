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
            // Step 1: Create order on server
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

            // Step 2: Open Razorpay checkout popup
            const options = {
                key: keyId,
                amount: amount * 100,
                currency: 'INR',
                name: 'Kanelijo',
                description: `${label} Sponsorship — Lifetime`,
                order_id: orderId,
                handler: async function (response: any) {
                    // Step 3: Verify payment on server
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
                    color: '#FF9F0A',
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
            <div className="bg-[var(--bg-surface)] p-8 sm:p-10 rounded-[24px] border border-[#30D158]/30 shadow-[var(--shadow-glass)] relative overflow-hidden text-center">
                <div className="w-16 h-16 bg-[#30D158]/10 border border-[#30D158]/25 flex items-center justify-center rounded-2xl mx-auto mb-5">
                    <CheckCircle2 className="w-8 h-8 text-[#30D158]" aria-hidden="true" />
                </div>
                <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">
                    Payment Successful!
                </h2>
                <p className="text-[var(--text-secondary)] text-sm font-normal mb-4 leading-relaxed">
                    Your {label} has been upgraded to Premium Sponsored status. A confirmation email has been sent to you.
                </p>
                <p className="text-xs text-[var(--text-secondary)] font-medium">Refreshing page...</p>
            </div>
        )
    }

    return (
        <div className="mango-iridescent-ring bg-[var(--bg-surface)] p-8 sm:p-10 rounded-[24px] border border-transparent shadow-[var(--shadow-glass)] relative overflow-hidden">
            <div className="relative z-10">
                <div className="text-center mb-8">
                    <p className="text-[var(--text-secondary)] font-semibold uppercase tracking-wider text-xs mb-3">
                        One-Time Fee
                    </p>
                    <h2 className="text-5xl sm:text-6xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] flex items-center justify-center gap-0.5 tabular-nums">
                        <IndianRupee className="w-10 h-10 sm:w-11 sm:h-11 text-[#FF9F0A]" aria-hidden="true" />
                        <span>{amount}</span>
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)] mt-2.5 font-medium">
                        Pay securely via Razorpay
                    </p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-[#FF375F]/10 border border-[#FF375F]/25 rounded-xl text-center">
                        <p className="text-xs font-semibold text-[#FF375F]">{error}</p>
                    </div>
                )}

                <button
                    onClick={handlePayment}
                    disabled={isProcessing}
                    className="w-full rounded-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-semibold py-3.5 px-6 transition-all text-base flex items-center justify-center gap-2 mb-6 shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed tabular-nums"
                >
                    {isProcessing ? (
                        <><Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> Processing...</>
                    ) : (
                        <><Zap className="w-5 h-5" aria-hidden="true" /> Pay ₹{amount} Now</>
                    )}
                </button>

                <div className="flex items-center justify-center gap-2 text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider">
                    <ShieldCheck className="w-4 h-4 text-[#30D158]" aria-hidden="true" />
                    <span>UPI • Cards • Net Banking • Wallets</span>
                </div>

                <div className="mt-4 flex items-center justify-center gap-2 text-[var(--text-secondary)] opacity-75">
                    <CreditCard className="w-4 h-4" aria-hidden="true" />
                    <span className="text-[10px] uppercase tracking-wider font-semibold">Secured by Razorpay</span>
                </div>
            </div>
        </div>
    );
}
