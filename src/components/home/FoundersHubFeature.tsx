"use client"

import Link from "next/link"
import { Users, Hexagon, Zap, ArrowRight, Code, Shield, Sparkles } from "lucide-react"

export default function FoundersHubFeature() {
    return (
        <div className="relative w-full py-16 md:py-32 overflow-hidden bg-[#050505] my-8 md:my-20 rounded-3xl md:rounded-[4rem] shadow-[0_0_100px_rgba(232,58,48,0.15)] border border-white/5 group perspective-1000">
            
            {/* Massive Ambient Glows */}
            <div className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-[#E83A30]/20 rounded-full blur-[120px] mix-blend-screen opacity-50 animate-pulse transition-opacity duration-1000 group-hover:opacity-70"></div>
            <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-orange-500/20 rounded-full blur-[100px] mix-blend-screen opacity-50"></div>
            
            {/* Grid Pattern */}
            <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.03] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]"></div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-20 items-center">
                    
                    {/* Left: Typography & Call to action */}
                    <div className="text-left relative z-20">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-orange-400 text-xs font-black tracking-[0.2em] uppercase mb-8 backdrop-blur-md shadow-[0_0_20px_rgba(234,88,12,0.1)]">
                            <Sparkles className="w-4 h-4 text-[#E83A30]" /> Invite-Only Network
                        </div>

                        <h2 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white leading-[0.9] tracking-tighter mb-8 break-words text-wrap">
                            Enter The<br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-[#E83A30] to-red-600 drop-shadow-[0_0_30px_rgba(232,58,48,0.4)]">Sanctum.</span>
                        </h2>

                        <p className="text-xl text-gray-400 mb-12 max-w-xl font-medium leading-relaxed">
                            No noise. No tourists. Just Sehore&apos;s most elite founders, investors, and elite developers building the next generation of Kanelijo.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <Link href="/network/join" className="group/btn relative inline-flex items-center justify-center gap-3 bg-white text-black px-10 py-5 rounded-2xl font-black text-lg hover:scale-105 transition-all duration-300 shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_rgba(255,255,255,0.5)] overflow-hidden w-full sm:w-auto">
                                <span className="relative z-10 flex items-center gap-2 group-hover/btn:text-white transition-colors duration-300">Claim Your Profile <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" /></span>
                                <div className="absolute inset-0 h-full w-0 bg-gradient-to-r from-orange-400 to-[#E83A30] transition-all duration-300 ease-out group-hover/btn:w-full z-0 opacity-0 group-hover/btn:opacity-100"></div>
                            </Link>
                        </div>
                        {/* Stats mini */}
                        <div className="mt-12 flex items-center gap-8 text-gray-500 font-bold uppercase tracking-widest text-xs">
                            <div className="flex items-center gap-2"><Zap className="w-4 h-4 text-yellow-500" /> Vetted</div>
                            <div className="flex items-center gap-2"><Shield className="w-4 h-4 text-emerald-500" /> Private</div>
                            <div className="flex items-center gap-2"><Code className="w-4 h-4 text-blue-500" /> Builders</div>
                        </div>
                    </div>

                    {/* Right: Jaw-dropping 3D abstract visual */}
                    <div className="relative h-[600px] w-full hidden lg:block perspective">
                        {/* Center glowing orb */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-tr from-[#E83A30] to-orange-400 rounded-full blur-[80px] opacity-40 animate-pulse"></div>
                        
                        {/* Floating Glassmorphic Cards */}
                        <div className="absolute top-[10%] right-[10%] w-72 h-80 bg-white/[0.02] border border-white/10 rounded-3xl backdrop-blur-3xl shadow-2xl transform rotate-12 transition-transform duration-700 hover:rotate-0 hover:scale-105 p-6 flex flex-col justify-between overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/20 rounded-full blur-2xl"></div>
                            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center border border-white/5">
                                <Hexagon className="w-6 h-6 text-orange-400" />
                            </div>
                            <div>
                                <div className="h-2 w-1/3 bg-white/20 rounded-full mb-3"></div>
                                <div className="h-2 w-2/3 bg-white/10 rounded-full mb-2"></div>
                                <div className="h-2 w-1/2 bg-white/5 rounded-full"></div>
                            </div>
                        </div>

                        <div className="absolute bottom-[10%] left-[5%] w-80 h-48 bg-gradient-to-br from-black to-gray-900 border border-gray-800 rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.8)] transform -rotate-6 transition-transform duration-700 hover:rotate-0 hover:scale-105 p-6 flex items-center gap-6 z-20">
                             <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-600 to-red-500 flex items-center justify-center shadow-lg shadow-red-500/30">
                                 <Users className="w-8 h-8 text-white" />
                             </div>
                             <div>
                                 <div className="text-white font-black text-xl mb-1 tracking-tight">Co-Founders</div>
                                 <div className="text-gray-500 font-medium text-sm">Actively searching</div>
                             </div>
                        </div>

                        {/* Top floating ring */}
                        <div className="absolute top-[35%] left-[15%] w-40 h-40 border border-orange-500/30 rounded-full blur-[1px]"></div>
                        <div className="absolute top-[38%] left-[18%] w-32 h-32 border border-[#E83A30]/40 rounded-full blur-[2px]"></div>
                    </div>

                </div>
            </div>
            
            {/* Subtle bottom stripe */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-[#E83A30] to-orange-500"></div>
        </div>
    )
}
