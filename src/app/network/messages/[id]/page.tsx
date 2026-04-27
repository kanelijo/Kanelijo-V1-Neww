import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ChatInterface } from './ClientChatUI'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function HubNetworkChatPage({ params }: { params: { id: string } }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const targetUserId = params.id

    const { data: myProfile } = await supabase.from('network_profiles').select('id').eq('user_id', user.id).single()
    if (!myProfile) redirect('/network')

    // Fetch FULL receiver profile for the drawer
    const { data: receiverProfile } = await supabase
        .from('network_profiles')
        .select('*')
        .eq('user_id', targetUserId)
        .single()

    const receiverName = receiverProfile?.full_name || 'Founder'

    // Fetch messages using two queries
    const { data: sentMessages } = await supabase
        .from('network_messages')
        .select('*')
        .eq('sender_id', user.id)
        .eq('receiver_id', targetUserId)

    const { data: receivedMessages } = await supabase
        .from('network_messages')
        .select('*')
        .eq('sender_id', targetUserId)
        .eq('receiver_id', user.id)

    // Mark received messages as read
    if (receivedMessages && receivedMessages.some(m => !m.is_read)) {
        await supabase
            .from('network_messages')
            .update({ is_read: true })
            .eq('sender_id', targetUserId)
            .eq('receiver_id', user.id)
            .eq('is_read', false)
    }

    const allMessages = [...(sentMessages || []), ...(receivedMessages || [])]
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

    return (
        <div className="fixed inset-0 z-[100] bg-white flex flex-col selection:bg-orange-100 selection:text-orange-900">
            <div className="bg-gray-100 px-4 py-3 flex items-center border-b border-gray-200 z-10 sticky top-0">
                <Link href="/network/discover" className="inline-flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-gray-900 transition-colors">
                    <ChevronLeft className="w-5 h-5" /> Back to Directory
                </Link>
            </div>

            <div className="flex-1 w-full relative overflow-hidden bg-[#ECE5DD]">
                <ChatInterface 
                    receiverId={targetUserId}
                    receiverName={receiverName}
                    receiverProfile={receiverProfile}
                    initialMessages={allMessages}
                    currentUserId={user.id}
                />
            </div>
        </div>
    )
}
