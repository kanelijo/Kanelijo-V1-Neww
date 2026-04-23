import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import TalentCard from '@/components/network/TalentCard'
import { Users, Hexagon, Search, ChevronLeft, Sparkles } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DiscoverPage({ searchParams }: { searchParams: { category?: string } }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login?next=/network/discover')

    // Gatekeeper
    const { data: myProfile } = await supabase.from('network_profiles').select('id').eq('user_id', user.id).single()

    let networkQuery = supabase
        .from('network_profiles')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })

    if (searchParams.category) {
        networkQuery = networkQuery.eq('role_category', searchParams.category)
    }

    const { data: networkProfiles } = myProfile ? await networkQuery : { data: [] }

    const CATEGORIES = ['All', 'Founder', 'Developer', 'Designer', 'Marketer', 'Investor', 'Sales', 'Product Manager', 'AI/ML Engineer', 'Data Scientist', 'Content Creator', 'Community Manager', 'Backend/Gen-AI', 'Frontend']
    const activeCategory = searchParams.category || 'All'

    return (
        <div className="min-h-screen bg-[#FAFAFA] pt-20 pb-20 selection:bg-orange-100 selection:text-orange-900 border-t border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
                
                <div className="mb-8">
                    <Link href="/network" className="inline-flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-gray-900 transition-colors mb-4">
                        <ChevronLeft className="w-4 h-4" /> Founders Hub
                    </Link>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tight">Discover Founders</h1>
                    <p className="text-gray-500 mt-2 font-medium">Browse the network and find your next co-founder, developer, or investor.</p>
                </div>

                {!myProfile ? (
                    <div className="relative bg-white rounded-[2rem] border border-gray-200 shadow-xl p-10 md:p-16 text-center max-w-3xl mx-auto overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[#E83A30] to-orange-400"></div>
                        <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-6 text-orange-500">
                            <Users className="w-10 h-10" />
                        </div>
                        <h2 className="text-3xl font-black text-gray-900 mb-4">The Directory is Exclusive.</h2>
                        <p className="text-gray-500 text-lg mb-10 max-w-md mx-auto">
                            To view and connect with other founders, you must first create your own profile.
                        </p>
                        <Link 
                            href="/network/join"
                            className="inline-flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-8 py-4 rounded-xl font-bold text-lg shadow-xl shadow-gray-900/20 transition-all hover:-translate-y-1"
                        >
                            <Sparkles className="w-5 h-5 text-orange-400" /> Create Your Profile
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Filters */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 hide-scrollbar border-b border-gray-200">
                            {CATEGORIES.map(cat => (
                                <Link
                                    key={cat}
                                    href={cat === 'All' ? '/network/discover' : `/network/discover?category=${encodeURIComponent(cat)}`}
                                    className={`px-4 py-2 rounded-t-lg text-sm font-bold transition-all flex-shrink-0 border-b-2 ${
                                        activeCategory === cat 
                                        ? 'border-gray-900 text-gray-900 bg-gray-50/50' 
                                        : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                                    }`}
                                >
                                    {cat}
                                </Link>
                            ))}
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
                                    <p className="text-gray-500">No profiles match this category yet. Be the first!</p>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
