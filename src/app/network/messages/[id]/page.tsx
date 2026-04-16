import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ChatInterface } from './ClientChatUI'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function HubNetworkChatPage({ params }: { params: { id: string } }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const targetUserId = params.id

    // Secure Gatekeeping: Ensure current user has a profile
    const { data: myProfile } = await supabase.from('network_profiles').select('id').eq('user_id', user.id).single()
    if (!myProfile) {
        redirect('/network') // Kick back to gatekeeper
    }

    // Fetch Target Details
    const { data: receiverProfile } = await supabase.from('network_profiles').select('full_name').eq('user_id', targetUserId).single()
    const receiverName = receiverProfile ? receiverProfile.full_name : 'Founder'

    // Fetch Message History
    const { data: rawMessages } = await supabase
        .from('network_messages')
        .select('*')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${targetUserId}),and(sender_id.eq.${targetUserId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true })

    // Mark as read natively (optional, assuming we have logic later to actually flag specific unread emails)
    // For MVP, just fetching and passing is enough

    return (
        <div className="min-h-screen bg-[#FDFDFD] pt-24 pb-20 selection:bg-orange-100 selection:text-orange-900">
            <div className="max-w-4xl mx-auto px-4">
                <div className="mb-6">
                    <Link href="/network" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
                        <ChevronLeft className="w-4 h-4" /> Back to Grid
                    </Link>
                </div>

                <ChatInterface 
                    receiverId={targetUserId}
                    receiverName={receiverName}
                    initialMessages={rawMessages || []}
                    currentUserId={user.id}
                />
            </div>
        </div>
    )
}
