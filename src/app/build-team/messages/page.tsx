import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function MessagesPage() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')
    const { data: myProfile } = await supabase.from('network_profiles').select('id').eq('user_id', user.id).single()
    if (!myProfile) redirect('/build-team/join')

    const { data: sent } = await supabase.from('network_messages').select('receiver_id, content, created_at').eq('sender_id', user.id).order('created_at', { ascending: false })
    const { data: received } = await supabase.from('network_messages').select('sender_id, content, created_at, is_read').eq('receiver_id', user.id).order('created_at', { ascending: false })

    const partnerMap = new Map<string, { lastMessage: string; lastTime: string; unread: boolean }>()
    for (const m of (sent || [])) { if (!partnerMap.has(m.receiver_id) || new Date(m.created_at) > new Date(partnerMap.get(m.receiver_id)!.lastTime)) partnerMap.set(m.receiver_id, { lastMessage: m.content, lastTime: m.created_at, unread: false }) }
    for (const m of (received || [])) { const e = partnerMap.get(m.sender_id); if (!e || new Date(m.created_at) > new Date(e.lastTime)) partnerMap.set(m.sender_id, { lastMessage: m.content, lastTime: m.created_at, unread: !m.is_read }) }

    const ids = Array.from(partnerMap.keys())
    let partners: any[] = []
    if (ids.length > 0) { const { data } = await supabase.from('network_profiles').select('user_id, full_name, avatar_url, role_category').in('user_id', ids); partners = data || [] }

    const conversations = partners.map(p => ({ ...p, ...(partnerMap.get(p.user_id) || {}) })).sort((a: any, b: any) => new Date(b.lastTime).getTime() - new Date(a.lastTime).getTime())

    return (
        <div className="min-h-screen pt-20 pb-24" style={{ background: '#f9f9fc' }}>
            <div className="max-w-3xl mx-auto px-6 py-8">
                <Link href="/build-team" className="inline-flex items-center gap-2 text-sm font-bold mb-6" style={{ color: '#747780' }}>← Build Team</Link>
                <h1 style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, fontSize: '1.75rem', color: '#1a1c1e' }}>Messages</h1>
                <p className="mt-2 mb-8 text-sm" style={{ color: '#43474f' }}>Your private conversations with founders.</p>

                {conversations.length > 0 ? (
                    <div className="space-y-3">
                        {conversations.map((c: any) => (
                            <Link key={c.user_id} href={`/build-team/messages/${c.user_id}`}
                                className="flex items-center gap-4 p-4 rounded-2xl transition-all hover:-translate-y-0.5"
                                style={{ background: '#ffffff', boxShadow: '0 8px 24px rgba(26,28,30,0.03)' }}>
                                <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0" style={{ background: '#dae2ff' }}>
                                    {c.avatar_url ? <img src={c.avatar_url} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center font-bold" style={{ color: '#00153d' }}>{c.full_name?.charAt(0)}</div>}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <h3 className="font-bold text-sm truncate" style={{ color: '#1a1c1e' }}>{c.full_name}</h3>
                                        <span className="text-xs flex-shrink-0 ml-2" style={{ color: '#747780' }}>{new Date(c.lastTime).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm truncate" style={{ color: '#43474f' }}>{c.lastMessage}</p>
                                        {c.unread && <div className="w-2.5 h-2.5 rounded-full flex-shrink-0 ml-2" style={{ background: '#632ce5' }}></div>}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 rounded-3xl" style={{ background: '#ffffff' }}>
                        <p className="text-lg font-bold mb-2" style={{ color: '#1a1c1e' }}>No conversations yet</p>
                        <p className="mb-6" style={{ color: '#747780' }}>Head to the directory and message a founder!</p>
                        <Link href="/build-team/discover" className="inline-block px-6 py-3 rounded-lg text-sm font-bold" style={{ background: 'linear-gradient(135deg, #632ce5, #7c4dff)', color: '#fff' }}>Browse Founders</Link>
                    </div>
                )}
            </div>
        </div>
    )
}
