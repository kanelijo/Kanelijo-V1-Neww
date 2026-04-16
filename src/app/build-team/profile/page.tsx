import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function ProfilePage() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')
    const { data: profile } = await supabase.from('network_profiles').select('*').eq('user_id', user.id).single()
    if (!profile) redirect('/build-team/join')

    const socialLinks = [
        profile.whatsapp_number && { label: 'WhatsApp', value: profile.whatsapp_number, href: `https://wa.me/${profile.whatsapp_number.replace(/[^0-9]/g,'')}`, bg: '#e8deff' },
        profile.instagram_handle && { label: 'Instagram', value: profile.instagram_handle, href: `https://instagram.com/${profile.instagram_handle.replace('@','')}`, bg: '#68fadd' },
        profile.linkedin_url && { label: 'LinkedIn', value: 'View Profile', href: profile.linkedin_url, bg: '#dae2ff' },
        profile.youtube_url && { label: 'YouTube', value: 'Channel', href: profile.youtube_url, bg: '#ffdad6' },
        profile.portfolio_url && { label: 'Website', value: profile.portfolio_url, href: profile.portfolio_url, bg: '#eeeef0' },
    ].filter(Boolean) as any[]

    return (
        <div className="min-h-screen pt-20 pb-20" style={{ background: '#f9f9fc' }}>
            <div className="max-w-3xl mx-auto px-6 py-8">
                <Link href="/build-team" className="inline-flex items-center gap-2 text-sm font-bold mb-6" style={{ color: '#747780' }}>← Build Team</Link>

                <div className="rounded-3xl overflow-hidden" style={{ background: '#ffffff', boxShadow: '0 20px 40px rgba(26,28,30,0.04)' }}>
                    <div className="p-8 pb-20 relative" style={{ background: 'linear-gradient(135deg, #00153d, #002867)' }}>
                        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, #632ce5, transparent 50%)' }}></div>
                        <h1 className="relative z-10 text-xl font-bold" style={{ color: '#ffffff', fontFamily: 'Manrope, sans-serif' }}>Your Profile</h1>
                    </div>

                    <div className="px-8 -mt-12 relative z-10">
                        <div className="w-24 h-24 rounded-3xl overflow-hidden border-4 border-white" style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}>
                            {profile.avatar_url 
                                ? <img src={profile.avatar_url} className="w-full h-full object-cover" alt="" />
                                : <div className="w-full h-full flex items-center justify-center text-2xl font-black" style={{ background: '#dae2ff', color: '#00153d' }}>{profile.full_name?.charAt(0)}</div>
                            }
                        </div>
                    </div>
                    
                    <div className="p-8 pt-4">
                        <h2 className="text-2xl" style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, color: '#1a1c1e' }}>{profile.full_name}</h2>
                        <span className="inline-block mt-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider" style={{ background: '#dae2ff', color: '#00153d' }}>{profile.role_category}</span>

                        <div className="mt-6">
                            <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#747780' }}>Bio</h3>
                            <p className="leading-relaxed" style={{ color: '#43474f', fontFamily: 'Inter, sans-serif', lineHeight: 1.6 }}>{profile.bio}</p>
                        </div>

                        {profile.looking_for && (
                            <div className="mt-6 p-4 rounded-2xl" style={{ background: '#e8deff' }}>
                                <span className="text-[10px] font-bold uppercase tracking-wider block mb-1" style={{ color: '#632ce5' }}>Looking For</span>
                                <span className="text-sm font-medium" style={{ color: '#1a1c1e' }}>{profile.looking_for}</span>
                            </div>
                        )}

                        {profile.skills?.length > 0 && (
                            <div className="mt-6">
                                <h3 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: '#747780' }}>Skills</h3>
                                <div className="flex flex-wrap gap-2">
                                    {profile.skills.map((s: string, i: number) => (
                                        <span key={i} className="px-3 py-1.5 rounded-full text-xs font-bold" style={{ background: '#68fadd', color: '#00201a' }}>{s}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {socialLinks.length > 0 && (
                            <div className="mt-8 pt-6" style={{ borderTop: '1px solid #eeeef0' }}>
                                <h3 className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: '#747780' }}>Social & Contact</h3>
                                <div className="space-y-2">
                                    {socialLinks.map((s, i) => (
                                        <a key={i} href={s.href} target="_blank" rel="noopener noreferrer"
                                            className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80"
                                            style={{ background: s.bg }}>
                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: '#43474f' }}>{s.label}</p>
                                                <p className="text-sm font-medium truncate" style={{ color: '#1a1c1e' }}>{s.value}</p>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
