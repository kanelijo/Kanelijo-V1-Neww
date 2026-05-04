import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, MessageSquare, ChevronRight, Check, CheckCheck } from 'lucide-react'
import ZenZaBottomNav from '@/components/network/ZenZaBottomNav'

export const dynamic = 'force-dynamic'

export default async function MessagesInbox() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: myProfile } = await supabase.from('network_profiles').select('id').eq('user_id', user.id).single()
    if (!myProfile) redirect('/network/join')

    // Fetch all conversations (messages where I'm sender or receiver)
    const { data: sentMessages } = await supabase
        .from('network_messages')
        .select('receiver_id, content, created_at, is_read')
        .eq('sender_id', user.id)
        .order('created_at', { ascending: false })

    const { data: receivedMessages } = await supabase
        .from('network_messages')
        .select('sender_id, content, created_at, is_read')
        .eq('receiver_id', user.id)
        .order('created_at', { ascending: false })

    // Build unique conversation partners
    const partnerMap = new Map<string, { lastMessage: string, lastTime: string, unread: boolean, isMine: boolean, isReadByOther: boolean }>()

    for (const msg of (sentMessages || [])) {
        if (!partnerMap.has(msg.receiver_id) || new Date(msg.created_at) > new Date(partnerMap.get(msg.receiver_id)!.lastTime)) {
            partnerMap.set(msg.receiver_id, { lastMessage: msg.content, lastTime: msg.created_at, unread: false, isMine: true, isReadByOther: msg.is_read })
        }
    }
    for (const msg of (receivedMessages || [])) {
        const existing = partnerMap.get(msg.sender_id)
        if (!existing || new Date(msg.created_at) > new Date(existing.lastTime)) {
            partnerMap.set(msg.sender_id, { lastMessage: msg.content, lastTime: msg.created_at, unread: !msg.is_read, isMine: false, isReadByOther: false })
        }
    }

    // Fetch partner profiles
    const partnerIds = Array.from(partnerMap.keys())
    let partners: any[] = []
    if (partnerIds.length > 0) {
        const { data } = await supabase.from('network_profiles').select('user_id, full_name, avatar_url, role_category').in('user_id', partnerIds)
        partners = data || []
    }

    // Sort by last message time
    const conversations = partners.map(p => ({
        ...p,
        ...(partnerMap.get(p.user_id) || { lastMessage: '', lastTime: '', unread: false, isMine: false, isReadByOther: false })
    })).sort((a, b) => new Date(b.lastTime).getTime() - new Date(a.lastTime).getTime())

    return (
        <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0A0A0A] pb-20">
            {/* Top Bar */}
            <div className="sticky top-0 z-40 bg-white/80 dark:bg-[#1A1A1A]/80 backdrop-blur-xl border-b border-gray-100 dark:border-[#363636]">
                <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between pl-10 pr-10">
                    <h1 className="text-xl font-black text-gray-900 dark:text-white">Messages</h1>
                </div>
            </div>
            <div className="max-w-lg mx-auto px-4 pt-4">

                {conversations.length > 0 ? (
                    <div className="space-y-3">
                        {conversations.map((conv) => (
                            <Link key={conv.user_id} href={`/network/messages/${conv.user_id}`}
                                className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all group">
                                <div className="w-12 h-12 rounded-2xl bg-gray-100 flex-shrink-0 overflow-hidden flex items-center justify-center">
                                    {conv.avatar_url ? (
                                        <img src={conv.avatar_url} className="w-full h-full object-cover" alt={conv.full_name} />
                                    ) : (
                                        <span className="font-black text-gray-400 text-lg">{conv.full_name?.charAt(0).toUpperCase()}</span>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <h3 className="font-bold text-gray-900 truncate">{conv.full_name}</h3>
                                        <span className="text-xs text-gray-400 font-medium flex-shrink-0 ml-2">
                                            {new Date(conv.lastTime).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-1.5 min-w-0 pr-2">
                                            {conv.isMine && (
                                                conv.isReadByOther ? (
                                                    <CheckCheck className="w-4 h-4 text-blue-500 flex-shrink-0" />
                                                ) : (
                                                    <Check className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                                )
                                            )}
                                            <p className="text-sm text-gray-500 truncate">
                                                {conv.lastMessage?.startsWith('[IMAGE]') ? '📷 Image' : conv.lastMessage}
                                            </p>
                                        </div>
                                        {conv.unread && !conv.isMine && (
                                            <div className="w-2.5 h-2.5 bg-[#E83A30] rounded-full flex-shrink-0 ml-2"></div>
                                        )}
                                    </div>
                                </div>
                                <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gray-500 flex-shrink-0" />
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <MessageSquare className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No conversations yet</h3>
                        <p className="text-gray-500 mb-6">Head to the directory and message a founder to get started!</p>
                        <Link href="/network/discover" className="bg-gray-900 hover:bg-black text-white px-6 py-3 rounded-xl font-bold text-sm transition-all inline-block">
                            Browse Directory
                        </Link>
                    </div>
                )}
            </div>
            <ZenZaBottomNav />
        </div>
    )
}
