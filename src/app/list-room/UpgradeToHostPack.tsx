'use client'

import { useState } from 'react';
import { IndianRupee, Zap, ShieldCheck, CheckCircle2, Star } from 'lucide-react';
import UPIPaymentModal from '@/components/payments/UPIPaymentModal';

interface UpgradeToHostPackProps {
    userId: string;
}

export default function UpgradeToHostPack({ userId }: UpgradeToHostPackProps) {
    const [showPayment, setShowPayment] = useState(false)

    return (
        <div className="bg-white max-w-lg mx-auto w-full rounded-2xl p-8 border border-gray-200 relative overflow-hidden text-center mt-10">

            <div className="w-20 h-20 bg-orange-50 flex items-center justify-center rounded-2xl mx-auto mb-6 border border-orange-100">
                <Star className="w-10 h-10 text-orange-500 fill-orange-500" />
            </div>
            
            <h1 className="text-3xl font-black mb-2 tracking-tight">Host Starter Pack</h1>
            <p className="text-gray-500 mb-8 text-sm max-w-xs mx-auto">
                Join Kanelijo as a verified Host and get priority visibility for your properties forever.
            </p>

            <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 mb-8 text-left space-y-4">
                <div className="flex items-center gap-3">
                    <div className="bg-green-100 p-1.5 rounded-full"><CheckCircle2 className="w-4 h-4 text-green-600" /></div>
                    <span className="font-semibold text-gray-800 tracking-tight">List up to <strong className="text-orange-500">3 Premium Rooms</strong></span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="bg-green-100 p-1.5 rounded-full"><CheckCircle2 className="w-4 h-4 text-green-600" /></div>
                    <span className="font-semibold text-gray-800 tracking-tight">Valid for <strong className="text-orange-500">1 Full Year</strong></span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="bg-green-100 p-1.5 rounded-full"><CheckCircle2 className="w-4 h-4 text-green-600" /></div>
                    <span className="font-semibold text-gray-800 tracking-tight">Direct automated WhatsApp notifications upon interest</span>
                </div>
            </div>

            <div className="flex justify-between items-end mb-8 px-4">
                <div className="text-left">
                    <p className="text-gray-400 text-xs uppercase tracking-widest font-bold mb-1">1 Year Plan</p>
                    <p className="text-gray-900 font-black text-4xl flex items-center">
                        <IndianRupee className="w-7 h-7" /> 49
                    </p>
                </div>
                <ShieldCheck className="w-10 h-10 text-gray-300" />
            </div>

            <button 
                onClick={() => setShowPayment(true)}
                className="w-full py-3.5 bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 active:scale-[0.97]"
            >
                <Zap className="w-5 h-5 fill-white" />
                Activate Host Package
            </button>

            <p className="mt-6 text-xs text-gray-400 font-medium tracking-wide uppercase">
                Pay via UPI • GPay / PhonePe / Paytm
            </p>

            {/* UPI Payment Modal */}
            <UPIPaymentModal
                isOpen={showPayment}
                onClose={() => setShowPayment(false)}
                amount={49}
                paymentFor="host_pack"
                title="Host Starter Pack"
                description="3 Room Listings • 1 Year Validity"
            />
        </div>
    );
}
