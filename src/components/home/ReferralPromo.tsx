import Link from 'next/link'
import { ArrowRight, IndianRupee, ShieldCheck, Trophy, Zap } from 'lucide-react'

export default function ReferralPromo() {
    return (
        <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-black rounded-[2rem] p-8 md:p-12 text-white shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none">
                <Trophy className="w-64 h-64 -mt-10 -mr-10 transform rotate-12" />
            </div>

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
                <div className="lg:col-span-3 space-y-6">
                    <span className="px-3 py-1.5 bg-[#E83A30]/20 text-[#E83A30] border border-[#E83A30]/30 rounded-full text-xs font-black uppercase tracking-wider">
                        🤝 Kanelijo Referral Program (KRP)
                    </span>
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                        Earn Real Payouts by Helping Your Peers!
                    </h2>
                    <p className="text-gray-400 text-sm md:text-base leading-relaxed max-w-xl">
                        Know a room or host looking for student tenants? List properties on Kanelijo, complete our verified milestones, and earn direct cash payouts of up to ₹100 directly to your UPI/PhonePe wallet!
                    </p>

                    <div className="flex flex-wrap gap-4 pt-2">
                        <Link
                            href="/referral"
                            className="bg-[#E83A30] hover:bg-[#d03326] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-[#E83A30]/20 flex items-center gap-2 text-sm"
                        >
                            Start Earning Now <ArrowRight className="w-4.5 h-4.5" />
                        </Link>
                        <Link
                            href="/help"
                            className="bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold px-6 py-3 rounded-xl transition-colors text-sm"
                        >
                            How it works
                        </Link>
                    </div>
                </div>

                <div className="lg:col-span-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 space-y-4">
                    <h3 className="font-black text-lg tracking-tight text-white flex items-center gap-2">
                        <Zap className="w-5 h-5 text-orange-400" /> Milestone Ladder
                    </h3>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2">
                            <span className="text-gray-400">1st Verified Listing</span>
                            <span className="font-mono text-green-400 font-bold">Earn ₹5</span>
                        </div>
                        <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2">
                            <span className="text-gray-400">2nd Verified Listing</span>
                            <span className="font-mono text-green-400 font-bold">Earn ₹10 total (Withdraw ₹5!)</span>
                        </div>
                        <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2">
                            <span className="text-gray-400">3rd Verified Listing</span>
                            <span className="font-mono text-green-400 font-bold">Earn ₹12 total</span>
                        </div>
                        <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2">
                            <span className="text-gray-400">5th Verified Listing</span>
                            <span className="font-mono text-green-400 font-bold">Earn ₹25 total</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-400">10th Verified Listing</span>
                            <span className="font-mono text-green-400 font-black">Earn ₹100 total</span>
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-wide">
                        <ShieldCheck className="w-4 h-4 text-green-400" />
                        100% Manually Verified & Released Instantly
                    </div>
                </div>
            </div>
        </div>
    )
}
