import Link from 'next/link'
// Icons powered by Font Awesome Kit

export default function ReferralPromo() {
    return (
        <section className="rounded-[40px] bg-[#141518] text-white p-8 md:p-12 border border-white/10 relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                <i className="fa-solid fa-trophy text-9xl -mt-6 -mr-6 transform rotate-12 text-white block" />
            </div>

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
                <div className="lg:col-span-3 space-y-5">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E05A38]/15 border border-[#E05A38]/30 text-[#E86043] text-xs font-black uppercase tracking-wider">
                        <span>🤝 #kanelijocommuniti · Referral Program</span>
                    </div>

                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-normal tracking-tight text-white leading-tight">
                        Power #kanelijocommuniti and earn real cash payouts.
                    </h2>

                    <p className="text-stone-300 text-sm md:text-base leading-relaxed max-w-xl">
                        Part of #kanelijocommuniti? Help students and owners list verified stays and properties on Kanelijo, complete verification milestones, and earn cash payouts directly to your UPI or PhonePe wallet!
                    </p>

                    <div className="flex flex-wrap gap-3 pt-2">
                        <Link
                            href="/referral"
                            className="rounded-full bg-[#E05A38] hover:bg-[#d04a28] text-white font-bold px-7 py-3 text-sm transition-transform active:scale-95 shadow-md flex items-center gap-2"
                        >
                            <span>Start Earning Now</span>
                            <i className="fa-solid fa-arrow-right text-xs" />
                        </Link>
                        <Link
                            href="/help"
                            className="rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold px-6 py-3 text-sm transition-colors"
                        >
                            How it works
                        </Link>
                    </div>
                </div>

                <div className="lg:col-span-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 sm:p-7 space-y-4">
                    <h3 className="font-bold text-base tracking-tight text-white flex items-center gap-2">
                        <i className="fa-solid fa-bolt text-[#E05A38] text-sm" />
                        <span>Milestone Ladder</span>
                    </h3>
                    
                    <div className="space-y-3 pt-1">
                        <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2.5">
                            <span className="text-stone-300">1st Verified Listing</span>
                            <span className="font-mono text-emerald-400 font-bold">Earn ₹5</span>
                        </div>
                        <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2.5">
                            <span className="text-stone-300">2nd Verified Listing</span>
                            <span className="font-mono text-emerald-400 font-bold">Earn ₹10 total</span>
                        </div>
                        <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2.5">
                            <span className="text-stone-300">3rd Verified Listing</span>
                            <span className="font-mono text-emerald-400 font-bold">Earn ₹12 total</span>
                        </div>
                        <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2.5">
                            <span className="text-stone-300">5th Verified Listing</span>
                            <span className="font-mono text-emerald-400 font-bold">Earn ₹25 total</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-stone-300 font-semibold">10th Verified Listing</span>
                            <span className="font-mono text-emerald-400 font-black">Earn ₹100 total</span>
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2 text-[10px] text-stone-400 font-bold uppercase tracking-wider">
                        <i className="fa-solid fa-shield-halved text-emerald-400 text-sm flex-shrink-0" />
                        <span>Manually Verified & Released to UPI</span>
                    </div>
                </div>
            </div>
        </section>
    )
}
