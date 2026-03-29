'use client'

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { processTestUnlock } from './actions';
import { createRazorpayOrder, verifyRazorpaySignature } from '@/app/actions/razorpay';
import { IndianRupee, Zap, ShieldCheck, Loader2 } from 'lucide-react';

export default function PaymentPlaceholderPage({ params }: { params: { id: string } }) {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')

    // 1. Inject Razorpay Script into the DOM so the checkout modal can pop up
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
            // 2. Safely ping our Next.js Servers to generate an official Order ID using our Secret Keys
            // Note: Razorpay STRICTLY limits the receipt string to 40 characters. A Supabase UUID is 36 chars.
            const order = await createRazorpayOrder(9, params.id)
            
            // 3. Configure the Checkout Modal!
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, // Safe to expose to client
                amount: order.amount,
                currency: "INR",
                name: "Kanelijo",
                description: "Unlock Room Owner Contact",
                image: "https://kanelijo.com/logo.png",
                order_id: order.id,
                theme: { color: "#E83A30" },
                prefill: {
                    name: "Kanelijo User"
                },
                handler: async function (response: any) {
                    setIsLoading(true) // Keep loading spinner while we verify on server
                    // 4. Payment Success Callback! Verify the cryptographic signature on our servers.
                    const isAuthentic = await verifyRazorpaySignature(
                        response.razorpay_order_id,
                        response.razorpay_payment_id,
                        response.razorpay_signature
                    )
                    
                    if (isAuthentic) {
                        // 5. Signature valid! Officially unlock the room in Supabase & fire WhatsApp Webhook
                        await processTestUnlock(params.id) 
                        router.push(`/rooms/${params.id}?payment=success`)
                    } else {
                        setIsLoading(false)
                        setError("Payment Verification Error. If you were charged, please contact support for an immediate automated refund.")
                    }
                }
            };

            // Launch the popup
            const rzp = new (window as any).Razorpay(options);
            rzp.on('payment.failed', function (response: any){
                setError("Payment Error: " + response.error.description);
                setIsLoading(false)
            });
            rzp.open();
            
        } catch (err: any) {
            setError(err.message || 'Error communicating with Razorpay. Check your API Keys.')
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center pt-24 p-4 text-center">
            
            <div className="bg-white max-w-md w-full rounded-3xl p-8 shadow-xl border border-gray-100 relative overflow-hidden">
                {/* Loader Overlay */}
                {isLoading && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
                        <Loader2 className="w-10 h-10 text-[#E83A30] animate-spin mb-3" />
                        <p className="text-gray-900 font-bold">Securely connecting to Razorpay...</p>
                    </div>
                )}

                <div className="w-16 h-16 bg-blue-50 flex items-center justify-center rounded-2xl mx-auto mb-6 text-blue-600">
                    <ShieldCheck className="w-8 h-8" />
                </div>
                
                <h1 className="text-2xl font-black mb-2">Unlock Contact</h1>
                <p className="text-gray-500 mb-8 text-sm">
                    Securely reveal the property owner's WhatsApp and direct phone number.
                </p>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 font-semibold text-sm">
                        {error}
                    </div>
                )}

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex justify-between items-center mb-8">
                    <span className="font-bold text-gray-700">Total Amount</span>
                    <span className="text-2xl font-black text-gray-900 flex items-center">
                        <IndianRupee className="w-6 h-6" /> 9
                    </span>
                </div>

                <button 
                    onClick={handlePayment}
                    disabled={isLoading}
                    className="w-full py-4 bg-[#3395FF] text-white font-bold rounded-xl shadow-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 hover:scale-[1.02]"
                >
                    <Zap className="w-5 h-5 fill-white" />
                    Pay via Razorpay
                </button>

                <p className="mt-6 text-xs text-gray-400 font-medium tracking-wide uppercase">
                    Secured by Razorpay • UPI & Cards accepted
                </p>
            </div>
            
            <Link href={`/rooms/${params.id}`} className="mt-8 px-6 py-3 text-gray-500 font-bold hover:text-black transition-colors rounded-xl">
                Cancel and Go Back
            </Link>
        </div>
    );
}
