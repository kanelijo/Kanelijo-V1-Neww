'use client';

import { useState } from 'react';
import { IndianRupee, ShieldCheck, Zap } from 'lucide-react';
import UPIPaymentModal from '@/components/payments/UPIPaymentModal';

export default function PremiumCheckoutClient({ type, amount, userId }: { type: 'library' | 'shop', amount: number, userId: string }) {
    const [showPayment, setShowPayment] = useState(false);

    const label = type === 'library' ? 'Library' : 'Shop'

    return (
        <div className="bg-white p-8 sm:p-10 rounded-2xl border border-gray-200 relative overflow-hidden">

            <div className="relative z-10">
                <div className="text-center mb-8">
                    <p className="text-gray-500 font-black uppercase tracking-widest text-sm mb-4">One-Time Fee</p>
                    <h2 className="text-6xl font-black text-gray-900 flex items-center justify-center gap-1">
                        <IndianRupee className="w-12 h-12" />{amount}
                    </h2>
                    <p className="text-sm text-gray-400 mt-2 font-medium">Pay securely via UPI</p>
                </div>

                <button
                    onClick={() => setShowPayment(true)}
                    className="w-full bg-gray-900 hover:bg-black text-white font-bold py-3.5 px-6 rounded-lg transition-colors text-lg flex items-center justify-center gap-2 mb-6 active:scale-[0.97]"
                >
                    <Zap className="w-6 h-6 text-yellow-500" /> Activate Sponsored Status
                </button>

                <div className="flex items-center justify-center gap-2 text-xs text-gray-400 font-bold uppercase tracking-widest">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    UPI • GPay / PhonePe / Paytm
                </div>
            </div>

            {/* UPI Payment Modal */}
            <UPIPaymentModal
                isOpen={showPayment}
                onClose={() => setShowPayment(false)}
                amount={amount}
                paymentFor={type === 'library' ? 'premium_library' : 'premium_shop'}
                title={`Sponsor ${label}`}
                description={`Lifetime Sponsored ${label} Placement`}
            />
        </div>
    );
}
