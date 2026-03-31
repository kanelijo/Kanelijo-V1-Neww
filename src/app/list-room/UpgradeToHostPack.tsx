'use client'

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createRazorpayOrder, verifyRazorpaySignature, upgradeHostCredits } from '@/app/actions/razorpay';
import { IndianRupee, Zap, ShieldCheck, Loader2, CheckCircle2, Star } from 'lucide-react';

interface UpgradeToHostPackProps {
    userId: string;
}

export default function UpgradeToHostPack({ userId }: UpgradeToHostPackProps) {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')

    // 1. Inject Razorpay Script into the DOM
    useEffect(() => {
        const script = document.createElement('script')
        script.src = 'https://checkout.razorpay.com/v1/checkout.js'
        script.async = true
        document.body.appendChild(script)
        return () => { 
            if (document.body.contains(script)) {
                document.body.removeChild(script) 
            }
        }
    }, [])

    const handlePayment = async () => {
        setIsLoading(true)
        setError('')
        
        try {
            // 2. Generate a 49 INR Order ID (receipt clamped to 40 chars via UUID)
            const order = await createRazorpayOrder(49, userId)
            
            // 3. Configure Razorpay modal
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
                amount: order.amount,
                currency: "INR",
                name: "Kanelijo Premium Host",
                description: "Starter Pack: 3 Room Listings",
                image: "https://kanelijo.com/logo.png",
                order_id: order.id,
                theme: { color: "#F0994E" },
                prefill: {
                    name: "Kanelijo Host Partner"
                },
                handler: async function (response: any) {
                    setIsLoading(true)
                    // 4. Verify cryptographic signature securely
                    const isAuthentic = await verifyRazorpaySignature(
                        response.razorpay_order_id,
                        response.razorpay_payment_id,
                        response.razorpay_signature
                    )
                    
                    if (isAuthentic) {
                        // 5. Signature valid! Inject the +3 Credits into the Supabase Profile
                        await upgradeHostCredits(userId) 
                        // Refresh the page seamlessly to unblock the form render
                        router.refresh()
                    } else {
                        setIsLoading(false)
                        setError("Payment Verification Error. System detected invalid signature.")
                    }
                }
            };

            const rzp = new (window as any).Razorpay(options);
            rzp.on('payment.failed', function (response: any){
                setError("Payment Failed: " + response.error.description);
                setIsLoading(false)
            });
            rzp.open();
            
        } catch (err: any) {
            setError(err.message || 'Payment initiation failed. Please check internet connection.')
            setIsLoading(false)
        }
    }

    return (
        <div className="bg-white max-w-lg mx-auto w-full rounded-3xl p-8 shadow-xl border border-gray-100 relative overflow-hidden text-center mt-10">
            {isLoading && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
                    <Loader2 className="w-10 h-10 text-[#F0994E] animate-spin mb-3" />
                    <p className="text-gray-900 font-bold">Securely connecting to Payment Gateway...</p>
                </div>
            )}

            <div className="w-20 h-20 bg-gradient-to-br from-yellow-50 to-orange-100 flex items-center justify-center rounded-3xl mx-auto mb-6">
                <Star className="w-10 h-10 text-orange-500 fill-orange-500" />
            </div>
            
            <h1 className="text-3xl font-black mb-2 tracking-tight">Host Starter Pack</h1>
            <p className="text-gray-500 mb-8 text-sm max-w-xs mx-auto">
                Join Kanelijo as a verified Host and get priority visibility for your properties forever.
            </p>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 font-semibold text-sm">
                    {error}
                </div>
            )}

            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 mb-8 text-left space-y-4">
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
                onClick={handlePayment}
                disabled={isLoading}
                className="w-full py-4 bg-gradient-to-r from-[#F0994E] to-orange-500 text-white font-black rounded-xl shadow-lg hover:shadow-orange-500/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
            >
                <Zap className="w-5 h-5 fill-white" />
                Activate Host Package
            </button>

            <p className="mt-6 text-xs text-gray-400 font-medium tracking-wide uppercase">
                Secured by Razorpay • UPI & All Cards Accepted
            </p>
        </div>
    );
}
