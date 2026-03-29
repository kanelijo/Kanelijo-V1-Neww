import Link from 'next/link';
import { processTestUnlock } from './actions';
import { IndianRupee, Zap, ShieldCheck } from 'lucide-react';

export default function PaymentPlaceholderPage({ params }: { params: { id: string } }) {
    // We bind the server action so it can be called seamlessly via a standard HTML submit button
    const unlockAction = processTestUnlock.bind(null, params.id);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center pt-24 p-4 text-center">
            
            <div className="bg-white max-w-md w-full rounded-3xl p-8 shadow-xl border border-gray-100">
                <div className="w-16 h-16 bg-[#F0994E]/10 flex items-center justify-center rounded-2xl mx-auto mb-6 text-[#F0994E]">
                    <ShieldCheck className="w-8 h-8" />
                </div>
                
                <h1 className="text-2xl font-black mb-2">Unlock Contact</h1>
                <p className="text-gray-500 mb-8 text-sm">
                    Securely reveal the property owner's WhatsApp and direct phone number.
                </p>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex justify-between items-center mb-8">
                    <span className="font-bold text-gray-700">Total Amount</span>
                    <span className="text-2xl font-black text-gray-900 flex items-center">
                        <IndianRupee className="w-6 h-6" /> 9
                    </span>
                </div>

                <form action={unlockAction}>
                    <button type="submit" className="w-full py-4 bg-gradient-to-r from-[#F0994E] to-orange-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 hover:scale-[1.02]">
                        <Zap className="w-5 h-5 fill-white" />
                        Simulate Payment & Unlock
                    </button>
                </form>

                <p className="mt-6 text-xs text-gray-400">
                    Razorpay Payment Gateway orchestration is actively under construction. This button simulates a successful API callback!
                </p>
            </div>
            
            <Link href={`/rooms/${params.id}`} className="mt-8 px-6 py-3 text-gray-500 font-bold hover:text-black transition-colors rounded-xl">
                Cancel and Go Back
            </Link>
        </div>
    );
}
