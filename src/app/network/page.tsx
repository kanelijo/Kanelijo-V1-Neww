import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { Users, Rocket, MessageSquare, Handshake, Search, ArrowRight, Hexagon, Zap, Globe, UserCircle2, Sparkles } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function FoundersHubLanding() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    let myProfile = null
    let memberCount = 0

    if (user) {
        const { data } = await supabase.from('network_profiles').select('id, full_name, avatar_url, role_category').eq('user_id', user.id).single()
        myProfile = data
    }

    const { count } = await supabase.from('network_profiles').select('*', { count: 'exact', head: true }).eq('is_active', true)
    memberCount = count || 0

    return (
        <div className="min-h-screen bg-[#FAFAFA] selection:bg-orange-100 selection:text-orange-900">
            
            {/* Hub Navigation Bar */}
            <div className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <Hexagon className="w-6 h-6 text-[#E83A30]" />
                        <span className="font-black text-lg tracking-tight"><span className="text-gray-900">Kane</span><span className="text-[#E83A30]">lijo</span></span>
                    </Link>
                    
                    <div className="hidden md:flex items-center gap-1">
                        <Link href="/network" className="px-4 py-2 text-sm font-bold text-[#E83A30] bg-red-50 rounded-lg">Home</Link>
                        <Link href="/network/discover" className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors">Discover</Link>
                        <Link href="/network/messages" className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors">Messages</Link>
                        <Link href="/rooms" className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors">Rooms</Link>
                        <Link href="/libraries" className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors">Libraries</Link>
                    </div>

                    <div className="flex items-center gap-3">
                        {myProfile ? (
                            <Link href="/network/profile" className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 px-3 py-2 rounded-xl transition-colors border border-gray-200">
                                <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-black text-xs overflow-hidden">
                                    {myProfile.avatar_url ? <img src={myProfile.avatar_url} className="w-full h-full object-cover" /> : myProfile.full_name?.charAt(0).toUpperCase()}
                                </div>
                                <span className="text-sm font-bold text-gray-700 hidden sm:block">{myProfile.full_name?.split(' ')[0]}</span>
                            </Link>
                        ) : (
                            <Link href="/network/join" className="bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-xl text-sm font-bold transition-all">
                                Join Hub
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-900 to-black"></div>
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-500 via-transparent to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#FAFAFA] to-transparent z-10"></div>
                
                <div className="max-w-5xl mx-auto text-center relative z-20">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-xs font-black tracking-widest uppercase mb-8 backdrop-blur-sm text-orange-400">
                        <Zap className="w-3.5 h-3.5" /> {memberCount} Founders Already Connected
                    </div>
                    
                    <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black text-white leading-[0.9] tracking-tight mb-8">
                        Find Your<br />
                        <span className="bg-gradient-to-r from-orange-400 to-[#E83A30] bg-clip-text text-transparent">Dream Team.</span>
                    </h1>
                    
                    <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
                        The exclusive network for ambitious builders in Sehore. Find co-founders, developers, designers, and investors to bring your ideas to life.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link 
                            href="/network/discover"
                            className="bg-white hover:bg-gray-50 text-gray-900 px-8 py-4 rounded-2xl font-bold text-lg shadow-2xl shadow-white/10 transition-all hover:-translate-y-0.5 flex items-center gap-3 w-full sm:w-auto justify-center"
                        >
                            <Search className="w-5 h-5" /> Find a Teammate
                        </Link>
                        {!myProfile && (
                            <Link 
                                href="/network/join"
                                className="border-2 border-white/20 hover:border-white/40 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all hover:-translate-y-0.5 flex items-center gap-3 backdrop-blur-sm w-full sm:w-auto justify-center"
                            >
                                <Sparkles className="w-5 h-5 text-orange-400" /> Create Your Profile
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            {/* What is Founders Hub */}
            <section className="py-20 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight mb-4">Built for Builders.</h2>
                        <p className="text-gray-500 text-lg max-w-xl mx-auto">Everything you need to find the right people, share ideas, and build something incredible together.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-8 rounded-3xl border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                            <div className="w-14 h-14 bg-orange-50 group-hover:bg-orange-100 rounded-2xl flex items-center justify-center mb-6 transition-colors">
                                <Search className="w-7 h-7 text-orange-500" />
                            </div>
                            <h3 className="text-xl font-black text-gray-900 mb-3">Discover Talent</h3>
                            <p className="text-gray-500 leading-relaxed">Browse through profiles of developers, designers, marketers, and visionaries. Filter by skills, roles, and what they&apos;re looking for.</p>
                        </div>
                        
                        <div className="bg-white p-8 rounded-3xl border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                            <div className="w-14 h-14 bg-blue-50 group-hover:bg-blue-100 rounded-2xl flex items-center justify-center mb-6 transition-colors">
                                <MessageSquare className="w-7 h-7 text-blue-500" />
                            </div>
                            <h3 className="text-xl font-black text-gray-900 mb-3">Direct Messaging</h3>
                            <p className="text-gray-500 leading-relaxed">Message founders directly inside Kanelijo. No need for WhatsApp or external apps. Get email alerts when someone reaches out.</p>
                        </div>
                        
                        <div className="bg-white p-8 rounded-3xl border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                            <div className="w-14 h-14 bg-green-50 group-hover:bg-green-100 rounded-2xl flex items-center justify-center mb-6 transition-colors">
                                <Handshake className="w-7 h-7 text-green-500" />
                            </div>
                            <h3 className="text-xl font-black text-gray-900 mb-3">Schedule Meetups</h3>
                            <p className="text-gray-500 leading-relaxed">Found the right person? Use Meeting Fixer to propose a physical meetup with date, time, and location — right inside the chat.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Links */}
            <section className="py-16 px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-gradient-to-br from-gray-900 to-black rounded-[2rem] p-10 sm:p-14 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500 rounded-full blur-3xl opacity-10 -mr-48 -mt-48"></div>
                        
                        <div className="relative z-10">
                            <h3 className="text-3xl sm:text-4xl font-black mb-4 tracking-tight">Ready to get started?</h3>
                            <p className="text-gray-400 text-lg mb-10 max-w-lg">Join the fastest-growing builder community in Sehore. Your next co-founder might be one click away.</p>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Link href="/network/discover" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10 p-5 rounded-2xl flex items-center gap-4 transition-all group">
                                    <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                        <Users className="w-6 h-6 text-orange-400" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white group-hover:text-orange-300 transition-colors">Browse Directory</h4>
                                        <p className="text-sm text-gray-400">Find founders by skill</p>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-gray-500 ml-auto group-hover:translate-x-1 transition-transform" />
                                </Link>
                                
                                <Link href="/network/join" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10 p-5 rounded-2xl flex items-center gap-4 transition-all group">
                                    <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                        <UserCircle2 className="w-6 h-6 text-blue-400" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white group-hover:text-blue-300 transition-colors">Build Your Profile</h4>
                                        <p className="text-sm text-gray-400">Showcase your skills</p>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-gray-500 ml-auto group-hover:translate-x-1 transition-transform" />
                                </Link>
                                
                                <Link href="/network/messages" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10 p-5 rounded-2xl flex items-center gap-4 transition-all group">
                                    <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                        <MessageSquare className="w-6 h-6 text-green-400" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white group-hover:text-green-300 transition-colors">Your Inbox</h4>
                                        <p className="text-sm text-gray-400">Check messages</p>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-gray-500 ml-auto group-hover:translate-x-1 transition-transform" />
                                </Link>
                                
                                <Link href="/" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10 p-5 rounded-2xl flex items-center gap-4 transition-all group">
                                    <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                        <Globe className="w-6 h-6 text-purple-400" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white group-hover:text-purple-300 transition-colors">Back to Kanelijo</h4>
                                        <p className="text-sm text-gray-400">Rooms, Libraries & more</p>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-gray-500 ml-auto group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-10 px-4 border-t border-gray-100">
                <div className="max-w-6xl mx-auto text-center">
                    <p className="text-sm text-gray-400 font-medium">Founders Hub by <Link href="/" className="text-[#E83A30] font-bold hover:underline">Kanelijo</Link> — Connecting Ambitious Minds in Sehore.</p>
                </div>
            </footer>
        </div>
    )
}
