'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { IndianRupee, ShieldCheck, Zap } from 'lucide-react';
import { createRazorpayOrder, verifyRazorpaySignature, upgradePremiumStatus } from '@/app/actions/razorpay';
import Script from 'next/script';

export default function PremiumCheckoutClient({ type, amount, userId }: { type: 'library' | 'shop', amount: number, userId: string }) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleUpgrade = async () => {
        setIsLoading(true);
        setError(null);

        try {
            // 1. Create Order securely on the server
            const orderIdForDb = `kanelijo_promo_${userId}_${Math.floor(Date.now() / 1000)}`;
            const safeReceipt = orderIdForDb.substring(0, 36);
            
            const orderFields = await createRazorpayOrder(amount, safeReceipt);

            // 2. Open Razorpay Checkout Window
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
                amount: orderFields.amount.toString(),
                currency: orderFields.currency,
                name: "Kanelijo Promotions",
                description: `Lifetime Sponsored ${type === 'library' ? 'Library' : 'Shop'} Placement`,
                image: "https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png",
                order_id: orderFields.id,
                
                handler: async function (response: any) {
                    setIsLoading(true);
                    
                    // 3. Verify Signature Authenticity
                    const isValid = await verifyRazorpaySignature(
                        response.razorpay_order_id,
                        response.razorpay_payment_id,
                        response.razorpay_signature
                    );

                    if (isValid) {
                        // 4. Upgrade Database Record (sets is_premium = true)
                        const dbResult = await upgradePremiumStatus(userId, type);
                        
                        if (dbResult.success) {
                            router.refresh(); // Will trigger the "Already Sponsored" UI
                        } else {
                            setError("Payment verified, but database upgrade failed. Please contact Kanelijo Support.");
                        }
                    } else {
                        setError("Payment signature verification failed. Possible tampering detected.");
                    }
                    setIsLoading(false);
                },
                theme: { color: "#E83A30" },
                modal: {
                    ondismiss: function() {
                        setIsLoading(false);
                    }
                }
            };

            const rzp = new (window as any).Razorpay(options);
            rzp.on('payment.failed', function (response: any){
                console.error(response.error);
                setError(`Payment Failed: ${response.error.description}`);
                setIsLoading(false);
            });
            rzp.open();

        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to initialize payment gateway.');
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-white p-8 sm:p-10 rounded-[2rem] shadow-2xl border border-gray-100 relative overflow-hidden">
            <Script src="https://checkout.razorpay.com/v1/checkout.js" />
            
            {/* Background Accent */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-gradient-to-br from-yellow-300 to-orange-400 opacity-20 blur-3xl rounded-full"></div>

            <div className="relative z-10">
                <div className="text-center mb-8">
                    <p className="text-gray-500 font-black uppercase tracking-widest text-sm mb-4">One-Time Fee</p>
                    <h2 className="text-6xl font-black text-gray-900 flex items-center justify-center gap-1">
                        <IndianRupee className="w-12 h-12" />{amount}
                    </h2>
                    <p className="text-sm text-gray-400 mt-2 font-medium">Billed securely via Razorpay UPI</p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-sm font-bold text-center">
                        {error}
                    </div>
                )}

                <button
                    onClick={handleUpgrade}
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-gray-900 to-black hover:from-black hover:to-gray-900 text-white font-black py-4 px-6 rounded-2xl shadow-xl shadow-gray-900/20 active:scale-95 transition-all text-lg flex items-center justify-center gap-2 mb-6 disabled:opacity-75 disabled:active:scale-100"
                >
                    {isLoading ? (
                        <>Processing Checkout...</>
                    ) : (
                        <>
                            <Zap className="w-6 h-6 text-yellow-500" /> Activate Sponsored Status
                        </>
                    )}
                </button>

                <div className="flex items-center justify-center gap-2 text-xs text-gray-400 font-bold uppercase tracking-widest">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    Secured by Razorpay
                </div>
            </div>
        </div>
    );
}
