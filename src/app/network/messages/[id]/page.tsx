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

    const allMessages = [...(sentMessages || []), ...(receivedMessages || [])]
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

    return (
        <div className="min-h-screen bg-[#ECE5DD] pt-24 pb-20 selection:bg-orange-100 selection:text-orange-900">
            <div className="max-w-4xl mx-auto px-4">
                <div className="mb-4">
                    <Link href="/network/discover" className="inline-flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-gray-900 transition-colors">
                        <ChevronLeft className="w-4 h-4" /> Back to Directory
                    </Link>
                </div>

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
