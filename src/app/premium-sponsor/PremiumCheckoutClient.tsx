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
                    color: '#E83A30',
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
            <div className="bg-white p-8 sm:p-10 rounded-2xl border border-green-200 relative overflow-hidden text-center">
                <div className="w-20 h-20 bg-green-50 flex items-center justify-center rounded-3xl mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-green-500" />
                </div>
                <h2 className="text-2xl font-black text-gray-900 mb-2">Payment Successful!</h2>
                <p className="text-gray-500 font-medium mb-4">
                    Your {label} has been upgraded to Premium Sponsored status. A confirmation email has been sent to you.
                </p>
                <p className="text-sm text-gray-400 font-medium">Refreshing page...</p>
            </div>
        )
    }

    return (
        <div className="bg-white p-8 sm:p-10 rounded-2xl border border-gray-200 relative overflow-hidden">

            <div className="relative z-10">
                <div className="text-center mb-8">
                    <p className="text-gray-500 font-black uppercase tracking-widest text-sm mb-4">One-Time Fee</p>
                    <h2 className="text-6xl font-black text-gray-900 flex items-center justify-center gap-1">
                        <IndianRupee className="w-12 h-12" />{amount}
                    </h2>
                    <p className="text-sm text-gray-400 mt-2 font-medium">Pay securely via Razorpay</p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl text-center">
                        <p className="text-sm font-bold text-red-600">{error}</p>
                    </div>
                )}

                <button
                    onClick={handlePayment}
                    disabled={isProcessing}
                    className="w-full bg-gray-900 hover:bg-black text-white font-bold py-3.5 px-6 rounded-lg transition-colors text-lg flex items-center justify-center gap-2 mb-6 active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {isProcessing ? (
                        <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
                    ) : (
                        <><Zap className="w-6 h-6 text-yellow-500" /> Pay ₹{amount} Now</>
                    )}
                </button>

                <div className="flex items-center justify-center gap-2 text-xs text-gray-400 font-bold uppercase tracking-widest">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    UPI • Cards • Net Banking • Wallets
                </div>

                <div className="mt-4 flex items-center justify-center gap-3 opacity-50">
                    <CreditCard className="w-5 h-5 text-gray-400" />
                    <span className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Secured by Razorpay</span>
                </div>
            </div>
        </div>
    );
}
