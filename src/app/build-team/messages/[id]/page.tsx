import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ChatInterface } from './ClientChatUI'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function ChatPage({ params }: { params: { id: string } }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: myProfile } = await supabase.from('network_profiles').select('id').eq('user_id', user.id).single()
    if (!myProfile) redirect('/build-team')

    const { data: receiverProfile } = await supabase.from('network_profiles').select('*').eq('user_id', params.id).single()
    const receiverName = receiverProfile?.full_name || 'Founder'

    const { data: sent } = await supabase.from('network_messages').select('*').eq('sender_id', user.id).eq('receiver_id', params.id)
    const { data: received } = await supabase.from('network_messages').select('*').eq('sender_id', params.id).eq('receiver_id', user.id)

    const allMessages = [...(sent || []), ...(received || [])].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

    return (
        <div className="min-h-screen pt-24 pb-20" style={{ background: '#f3f3f6' }}>
            <div className="max-w-4xl mx-auto px-4">
                <div className="mb-4">
                    <Link href="/build-team/messages" className="inline-flex items-center gap-2 text-sm font-bold" style={{ color: '#747780' }}>← Messages</Link>
                </div>
                <ChatInterface receiverId={params.id} receiverName={receiverName} receiverProfile={receiverProfile} initialMessages={allMessages} currentUserId={user.id} />
            </div>
        </div>
    )
}
