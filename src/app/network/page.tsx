import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Users, Rocket, MessageSquare, Handshake, Search, ArrowRight, Hexagon, Zap, Globe, UserCircle2, Sparkles } from 'lucide-react'
import { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
    title: "ZenZa | Builder Community & Connections in Sehore",
    description: "Connect with ambitious builders, developers, and investors in Sehore. Find your co-founder and build your dream team on ZenZa by Kanelijo.",
};

export default async function ZenZaLanding() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // If user has a ZenZa profile, redirect to feed, otherwise redirect to onboarding
    if (user) {
        const { data } = await supabase.from('network_profiles').select('id').eq('user_id', user.id).single()
        if (data) redirect('/network/feed')
        else redirect('/network/join')
    }

    const { count } = await supabase.from('network_profiles').select('*', { count: 'exact', head: true }).eq('is_active', true)
    const memberCount = count || 0

    return (
        <div className="min-h-screen bg-[#FAFAFA] selection:bg-orange-100 selection:text-orange-900">

            {/* Hero Section */}
            <section className="pt-5 pb-8 px-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-900 to-black"></div>
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-500 via-transparent to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#FAFAFA] to-transparent z-10"></div>

                <div className="max-w-5xl mx-auto text-center relative z-20">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-xs font-black tracking-widest uppercase mb-8 backdrop-blur-sm text-orange-400">
                        <Zap className="w-3.5 h-3.5" /> {memberCount} Builders Already Connected
                    </div>

                    <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black text-white leading-[0.9] tracking-tight mb-4">
                        <span className="bg-gradient-to-r from-[#E8623A] to-[#F0994E] bg-clip-text text-transparent">ZenZa</span>
                    </h1>
                    <p className="text-2xl sm:text-3xl font-black text-white mb-8">
                        Find Your Dream Team.
                    </p>

                    <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
                        The exclusive social network for ambitious builders in Sehore. Find co-founders, developers, designers, and investors.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link
                            href="/network/join"
                            className="bg-gradient-to-r from-[#E8623A] to-[#F0994E] hover:opacity-90 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-2xl shadow-orange-600/20 transition-all hover:-translate-y-0.5 flex items-center gap-3 w-full sm:w-auto justify-center"
                        >
                            <Sparkles className="w-5 h-5" /> Join ZenZa
                        </Link>
                        <Link
                            href="/network/discover"
                            className="border-2 border-white/20 hover:border-white/40 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all hover:-translate-y-0.5 flex items-center gap-3 backdrop-blur-sm w-full sm:w-auto justify-center"
                        >
                            <Search className="w-5 h-5" /> Explore People
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-20 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight mb-4">Built for Builders.</h2>
                        <p className="text-gray-500 text-lg max-w-xl mx-auto">Your social platform for finding the right people and building incredible things together.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-8 rounded-3xl border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                            <div className="w-14 h-14 bg-orange-50 group-hover:bg-orange-100 rounded-2xl flex items-center justify-center mb-6 transition-colors">
                                <Search className="w-7 h-7 text-orange-500" />
                            </div>
                            <h3 className="text-xl font-black text-gray-900 mb-3">Discover & Connect</h3>
                            <p className="text-gray-500 leading-relaxed">Browse profiles, connect with builders, and grow your network with advanced filters by role and skills.</p>
                        </div>

                        <div className="bg-white p-8 rounded-3xl border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                            <div className="w-14 h-14 bg-pink-50 group-hover:bg-pink-100 rounded-2xl flex items-center justify-center mb-6 transition-colors">
                                <Rocket className="w-7 h-7 text-pink-500" />
                            </div>
                            <h3 className="text-xl font-black text-gray-900 mb-3">Feed & Stories</h3>
                            <p className="text-gray-500 leading-relaxed">Share your progress, post updates, add stories, and engage with likes, comments, and shares.</p>
                        </div>

                        <div className="bg-white p-8 rounded-3xl border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                            <div className="w-14 h-14 bg-blue-50 group-hover:bg-blue-100 rounded-2xl flex items-center justify-center mb-6 transition-colors">
                                <MessageSquare className="w-7 h-7 text-blue-500" />
                            </div>
                            <h3 className="text-xl font-black text-gray-900 mb-3">Real-Time Chat</h3>
                            <p className="text-gray-500 leading-relaxed">Message anyone directly with emoji, image sharing, and read receipts — all inside ZenZa.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-16 px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-gradient-to-br from-gray-900 to-black rounded-[2rem] p-10 sm:p-14 text-white text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-[#E8623A] rounded-full blur-3xl opacity-10 -mr-48 -mt-48"></div>
                        <div className="relative z-10">
                            <h3 className="text-3xl sm:text-4xl font-black mb-4 tracking-tight">Ready to build?</h3>
                            <p className="text-gray-400 text-lg mb-10 max-w-lg mx-auto">Your next co-founder might be one click away.</p>
                            <Link href="/network/join" className="inline-flex items-center gap-3 bg-gradient-to-r from-[#E8623A] to-[#F0994E] text-white px-8 py-4 rounded-2xl font-bold text-lg hover:opacity-90 transition-all shadow-xl shadow-orange-600/20">
                                <Sparkles className="w-5 h-5" /> Create Your ZenZa Profile
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <footer className="py-10 px-4 border-t border-gray-100">
                <div className="max-w-6xl mx-auto text-center">
                    <p className="text-sm text-gray-400 font-medium">ZenZa by <Link href="/" className="text-[#E83A30] font-bold hover:underline">Kanelijo</Link> — Connecting Ambitious Minds in Sehore.</p>
                </div>
            </footer>
        </div>
    )
}
