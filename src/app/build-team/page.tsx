import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

const NAV_ITEMS = [
    { label: 'Discovery', href: '/build-team', icon: 'explore' },
    { label: 'My Profile', href: '/build-team/profile', icon: 'person' },
    { label: 'Messages', href: '/build-team/messages', icon: 'chat' },
    { label: 'Directory', href: '/build-team/discover', icon: 'group' },
]

export default async function BuildTeamPage() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data: profile } = user 
        ? await supabase.from('network_profiles').select('full_name, avatar_url, role_category').eq('user_id', user.id).single()
        : { data: null }

    const { count: memberCount } = await supabase
        .from('network_profiles')
        .select('id', { count: 'exact', head: true })
        .eq('is_active', true)

    return (
        <div className="min-h-screen" style={{ background: '#f9f9fc' }}>
            {/* ─── Top Navigation ─── */}
            <nav className="fixed top-0 left-0 right-0 z-50" style={{ background: 'rgba(249,249,252,0.75)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <Link href="/" className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #00153d, #002867)' }}>
                                <span className="text-white font-black text-sm">K</span>
                            </div>
                            <span style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, fontSize: '1.1rem', color: '#1a1c1e', letterSpacing: '-0.02em' }}>
                                <span style={{ color: '#00153d' }}>Build</span><span style={{ color: '#632ce5' }}>Team</span>
                            </span>
                        </Link>

                        <div className="hidden md:flex items-center gap-1">
                            {NAV_ITEMS.map(item => (
                                <Link key={item.href} href={item.href}
                                    className="px-4 py-2 text-sm font-semibold transition-colors rounded-lg"
                                    style={{ color: '#43474f', fontFamily: 'Inter, sans-serif' }}>
                                    {item.label}
                                </Link>
                            ))}
                        </div>

                        <div className="flex items-center gap-3">
                            {profile ? (
                                <Link href="/build-team/profile" className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all" style={{ background: '#eeeef0' }}>
                                    <div className="w-7 h-7 rounded-lg overflow-hidden" style={{ background: '#dae2ff' }}>
                                        {profile.avatar_url ? (
                                            <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-xs font-black" style={{ color: '#00153d' }}>
                                                {profile.full_name?.charAt(0)}
                                            </div>
                                        )}
                                    </div>
                                    <span className="text-xs font-bold hidden sm:inline" style={{ color: '#1a1c1e' }}>{profile.full_name?.split(' ')[0]}</span>
                                </Link>
                            ) : (
                                <Link href="/login" className="text-sm font-bold px-4 py-2 rounded-lg" style={{ color: '#632ce5' }}>
                                    Sign In
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* ─── Hero Section ─── */}
            <div className="pt-16">
                <div className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #00153d 0%, #002867 100%)' }}>
                    <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 75% 25%, #632ce5 0%, transparent 50%), radial-gradient(circle at 25% 75%, #00BFA5 0%, transparent 50%)' }}></div>
                    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 md:py-28 relative z-10">
                        <div className="max-w-3xl">
                            <p className="text-xs font-bold uppercase tracking-[0.2em] mb-6" style={{ color: '#44ddc1', fontFamily: 'Inter, sans-serif' }}>
                                Kanelijo Founders Network · {memberCount || 0} Members
                            </p>
                            <h1 style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, fontSize: 'clamp(2rem, 5vw, 3.5rem)', lineHeight: 1.1, letterSpacing: '-0.02em', color: '#ffffff' }}>
                                Shape the future of <span style={{ color: '#b1c5ff' }}>collaboration</span>
                            </h1>
                            <p className="mt-6 text-lg leading-relaxed" style={{ color: 'rgba(255,255,255,0.7)', fontFamily: 'Inter, sans-serif', maxWidth: '540px' }}>
                                Discover elite founders, breakthrough projects, and the next wave of innovation — tailored to your network in Sehore.
                            </p>
                            <div className="flex flex-wrap gap-3 mt-10">
                                <Link href={profile ? '/build-team/discover' : '/build-team/join'}
                                    className="px-7 py-3.5 rounded-lg text-sm font-bold transition-all hover:opacity-90"
                                    style={{ background: 'linear-gradient(135deg, #632ce5, #7c4dff)', color: '#ffffff', fontFamily: 'Inter, sans-serif' }}>
                                    {profile ? 'Explore Directory' : 'Join The Network'}
                                </Link>
                                <Link href="/build-team/discover"
                                    className="px-7 py-3.5 rounded-lg text-sm font-bold transition-all"
                                    style={{ border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.8)', fontFamily: 'Inter, sans-serif' }}>
                                    Browse Founders
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── Feature Cards ─── */}
            <div className="max-w-7xl mx-auto px-6 lg:px-8 -mt-8 relative z-20">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {[
                        { title: 'Discovery Feed', desc: 'Browse curated founder profiles and breakthrough projects matched to your goals.', color: '#632ce5', bg: '#e8deff' },
                        { title: 'Direct Messages', desc: 'Connect with founders through private, real-time conversations. No barriers.', color: '#00153d', bg: '#dae2ff' },
                        { title: 'Meeting Fixer', desc: 'Schedule physical meetups in Sehore — cafes, co-working spaces, anywhere.', color: '#005145', bg: '#68fadd' },
                    ].map((f, i) => (
                        <div key={i} className="p-7 rounded-2xl transition-all hover:-translate-y-1" style={{ background: '#ffffff', boxShadow: '0 20px 40px rgba(26,28,30,0.04)' }}>
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-5" style={{ background: f.bg }}>
                                <div className="w-5 h-5 rounded-full" style={{ background: f.color }}></div>
                            </div>
                            <h3 className="font-bold text-base mb-2" style={{ color: '#1a1c1e', fontFamily: 'Manrope, sans-serif' }}>{f.title}</h3>
                            <p className="text-sm leading-relaxed" style={{ color: '#43474f', fontFamily: 'Inter, sans-serif', lineHeight: 1.6 }}>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* ─── Quick Navigation Grid ─── */}
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
                <h2 className="mb-10" style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, fontSize: '1.75rem', color: '#1a1c1e' }}>
                    Quick Links
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Find Rooms', href: '/rooms', emoji: '🏠' },
                        { label: 'Libraries', href: '/libraries', emoji: '📚' },
                        { label: 'Browse Jobs', href: '/jobs', emoji: '💼' },
                        { label: 'Build Team', href: '/build-team/discover', emoji: '🤝' },
                    ].map((link, i) => (
                        <Link key={i} href={link.href} className="p-5 rounded-xl transition-all hover:-translate-y-0.5 group" style={{ background: '#f3f3f6' }}>
                            <span className="text-2xl block mb-3">{link.emoji}</span>
                            <span className="text-sm font-bold block" style={{ color: '#1a1c1e', fontFamily: 'Inter, sans-serif' }}>{link.label}</span>
                        </Link>
                    ))}
                </div>
            </div>

            {/* ─── Mobile Bottom Nav ─── */}
            <div className="fixed bottom-0 left-0 right-0 md:hidden z-50 px-4 pb-4">
                <div className="rounded-2xl py-3 px-2 flex items-center justify-around" style={{ background: 'rgba(0,21,61,0.95)', backdropFilter: 'blur(20px)' }}>
                    {NAV_ITEMS.map(item => (
                        <Link key={item.href} href={item.href} className="flex flex-col items-center gap-1 px-3 py-1">
                            <span className="material-symbols-outlined text-xl" style={{ color: 'rgba(255,255,255,0.7)', fontSize: '20px' }}>
                                {item.icon}
                            </span>
                            <span className="text-[10px] font-bold" style={{ color: 'rgba(255,255,255,0.5)' }}>{item.label}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}
