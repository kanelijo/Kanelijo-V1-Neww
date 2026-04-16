import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function DiscoverPage({ searchParams }: { searchParams: { category?: string } }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login?next=/build-team/discover')

    const { data: myProfile } = await supabase.from('network_profiles').select('id').eq('user_id', user.id).single()

    let networkQuery = supabase
        .from('network_profiles')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })

    if (searchParams.category) {
        networkQuery = networkQuery.eq('role_category', searchParams.category)
    }

    const { data: profiles } = myProfile ? await networkQuery : { data: [] }

    const CATEGORIES = ['All', 'Developer', 'Designer', 'Marketer', 'Founder', 'Investor', 'Sales', 'Product Manager']
    const activeCategory = searchParams.category || 'All'

    return (
        <div className="min-h-screen pt-20 pb-24" style={{ background: '#f9f9fc' }}>
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
                <Link href="/build-team" className="inline-flex items-center gap-2 text-sm font-bold mb-6 transition-colors" style={{ color: '#747780', fontFamily: 'Inter, sans-serif' }}>
                    ← Build Team
                </Link>
                <h1 style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, fontSize: '2rem', color: '#1a1c1e', letterSpacing: '-0.02em' }}>
                    Discovery Feed
                </h1>
                <p className="mt-2 text-base" style={{ color: '#43474f', fontFamily: 'Inter, sans-serif' }}>
                    Browse elite founders and breakthrough projects in the network.
                </p>

                {!myProfile ? (
                    <div className="mt-12 p-12 rounded-2xl text-center max-w-2xl mx-auto" style={{ background: '#ffffff', boxShadow: '0 20px 40px rgba(26,28,30,0.04)' }}>
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6" style={{ background: '#dae2ff' }}>
                            <span className="text-2xl">🔒</span>
                        </div>
                        <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: 'Manrope, sans-serif', color: '#1a1c1e' }}>The Directory is Exclusive</h2>
                        <p className="mb-8" style={{ color: '#43474f', fontFamily: 'Inter, sans-serif' }}>Create your profile to view and connect with other founders.</p>
                        <Link href="/build-team/join" className="inline-block px-8 py-3.5 rounded-lg text-sm font-bold transition-all" style={{ background: 'linear-gradient(135deg, #632ce5, #7c4dff)', color: '#ffffff' }}>
                            Create Your Profile
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Category Filters */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-3 mt-8 mb-6" style={{ scrollbarWidth: 'none' }}>
                            {CATEGORIES.map(cat => (
                                <Link key={cat} href={cat === 'All' ? '/build-team/discover' : `/build-team/discover?category=${encodeURIComponent(cat)}`}
                                    className="px-4 py-2 rounded-full text-sm font-bold transition-all flex-shrink-0"
                                    style={activeCategory === cat 
                                        ? { background: '#00153d', color: '#ffffff' }
                                        : { background: '#eeeef0', color: '#43474f' }
                                    }>
                                    {cat}
                                </Link>
                            ))}
                        </div>

                        {/* Profiles Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {profiles && profiles.length > 0 ? profiles.map(p => (
                                <div key={p.id} className="p-6 rounded-2xl transition-all hover:-translate-y-1" style={{ background: '#ffffff', boxShadow: '0 20px 40px rgba(26,28,30,0.04)' }}>
                                    <div className="flex items-start gap-4 mb-4">
                                        <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0" style={{ background: '#dae2ff' }}>
                                            {p.avatar_url ? (
                                                <img src={p.avatar_url} className="w-full h-full object-cover" alt={p.full_name} />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center font-bold text-lg" style={{ color: '#00153d' }}>{p.full_name?.charAt(0)}</div>
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="font-bold text-base truncate" style={{ color: '#1a1c1e', fontFamily: 'Manrope, sans-serif' }}>{p.full_name}</h3>
                                            <span className="text-[10px] font-bold uppercase tracking-[0.1em] px-2 py-0.5 rounded" style={{ background: '#dae2ff', color: '#00153d' }}>
                                                {p.role_category}
                                            </span>
                                        </div>
                                    </div>
                                    <p className="text-sm leading-relaxed line-clamp-3 mb-4" style={{ color: '#43474f', fontFamily: 'Inter, sans-serif', lineHeight: 1.6 }}>{p.bio}</p>
                                    
                                    {p.skills?.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 mb-4">
                                            {p.skills.slice(0, 4).map((s: string, i: number) => (
                                                <span key={i} className="px-2 py-1 rounded-full text-[10px] font-bold" style={{ background: '#68fadd', color: '#00201a' }}>{s}</span>
                                            ))}
                                        </div>
                                    )}

                                    {p.looking_for && (
                                        <div className="p-3 rounded-xl mb-4" style={{ background: '#f3f3f6' }}>
                                            <span className="text-[10px] font-bold uppercase tracking-wider block mb-1" style={{ color: '#632ce5' }}>Looking For</span>
                                            <span className="text-xs font-medium" style={{ color: '#1a1c1e' }}>{p.looking_for}</span>
                                        </div>
                                    )}

                                    <Link href={`/build-team/messages/${p.user_id}`}
                                        className="block w-full text-center py-2.5 rounded-lg text-sm font-bold transition-all"
                                        style={{ background: 'linear-gradient(135deg, #632ce5, #7c4dff)', color: '#ffffff' }}>
                                        Message
                                    </Link>
                                </div>
                            )) : (
                                <div className="col-span-full py-20 text-center">
                                    <p className="text-lg font-bold" style={{ color: '#747780' }}>No founders yet — be the first!</p>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
