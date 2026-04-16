import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import TalentCard from '@/components/network/TalentCard'
import { Users, Lock, ChevronRight, Sparkles, Filter, Hexagon } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function FoundersHubPage({ searchParams }: { searchParams: { category?: string } }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login?next=/network')
    }

    // Gatekeeper Logic: Check if user has a network profile
    const { data: myProfile } = await supabase
        .from('network_profiles')
        .select('id, is_active')
        .eq('user_id', user.id)
        .single()

    const hasProfile = !!myProfile

    // If they have a profile, fetch the network
    let networkQuery = supabase
        .from('network_profiles')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })

    if (searchParams.category) {
        networkQuery = networkQuery.eq('role_category', searchParams.category)
    }

    const { data: networkProfiles } = hasProfile ? await networkQuery : { data: [] }

    const CATEGORIES = ['All', 'Developer', 'Designer', 'Marketer', 'Founder', 'Investor', 'Sales']
    const activeCategory = searchParams.category || 'All'

    return (
        <div className="min-h-screen bg-[#FDFDFD] pt-24 pb-20 selection:bg-orange-100 selection:text-orange-900">
            {/* Header */}
            <div className="bg-gray-900 text-white py-16 px-4 md:px-8 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-400 via-gray-900 to-gray-900"></div>
                <div className="max-w-7xl mx-auto relative z-10 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-black tracking-widest uppercase mb-6 backdrop-blur-sm text-orange-400">
                        <Hexagon className="w-4 h-4" /> SEHORE STARTUP ECOSYSTEM
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight">The Founders Hub.</h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto font-medium">
                        Connect with ambitious developers, creators, marketers, and visionaries building the future.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative -mt-8 z-20">
                {/* Gatekeeper Overlay */}
                {!hasProfile ? (
                    <div className="relative bg-white rounded-[2rem] border border-gray-200 shadow-2xl p-10 md:p-16 text-center max-w-3xl mx-auto overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[#E83A30] to-orange-400"></div>
                        <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-6 text-orange-500">
                            <Lock className="w-10 h-10" />
                        </div>
                        <h2 className="text-3xl font-black text-gray-900 mb-4">The Hub is Exclusive.</h2>
                        <p className="text-gray-500 text-lg mb-10 max-w-md mx-auto">
                            To view and connect with other ambitious founders in the network, you must first create your own talent profile.
                        </p>
                        <Link 
                            href="/network/join"
                            className="inline-flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-8 py-4 rounded-xl font-bold text-lg shadow-xl shadow-gray-900/20 transition-all hover:-translate-y-1"
                        >
                            <Sparkles className="w-5 h-5 text-orange-400" /> Apply to Join The Hub
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Filters */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                            <div className="flex items-center gap-3 overflow-x-auto pb-2 md:pb-0 hide-scrollbar flex-1">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-2">Filter</span>
                                {CATEGORIES.map(cat => (
                                    <Link
                                        key={cat}
                                        href={cat === 'All' ? '/network' : `/network?category=${encodeURIComponent(cat)}`}
                                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex-shrink-0 border ${
                                            activeCategory === cat 
                                            ? 'bg-gray-900 border-gray-900 text-white' 
                                            : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                                        }`}
                                    >
                                        {cat}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Network Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {networkProfiles && networkProfiles.length > 0 ? (
                                networkProfiles.map(profile => (
                                    <TalentCard key={profile.id} profile={profile} />
                                ))
                            ) : (
                                <div className="col-span-full py-20 text-center">
                                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Users className="w-8 h-8 text-gray-300" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">No Founders Found</h3>
                                    <p className="text-gray-500">There are no ambitious minds perfectly matching this category yet.</p>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
