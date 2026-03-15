'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { MessageSquare, User } from 'lucide-react'
import Link from 'next/link'

export default function MessagesTab({ userId }: { userId: string }) {
    const supabase = createClient()
    const [conversations, setConversations] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchConversations = async () => {
            // Because Supabase RPC is best for grouping, but we want to stick to pure client queries,
            // we will fetch all messages where user is sender or receiver, then group in memory.
            const { data, error } = await supabase
                .from('messages')
                .select(`
                    id, content, created_at, read, sender_id, receiver_id, room_id,
                    sender:profiles!sender_id(full_name, profile_image),
                    receiver:profiles!receiver_id(full_name, profile_image),
                    room:rooms(title)
                `)
                .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
                .order('created_at', { ascending: false })

            if (data && !error) {
                // Group by the "other person" and room
                const threadMap = new Map()
                
                data.forEach((msg: any) => {
                    const isSender = msg.sender_id === userId
                    const otherId = isSender ? msg.receiver_id : msg.sender_id
                    const otherProfile = isSender ? msg.receiver : msg.sender
                    // Unique thread identifier: other_person_id + room_id
                    const threadKey = `${otherId}_${msg.room_id}`
                    
                    if (!threadMap.has(threadKey)) {
                        threadMap.set(threadKey, {
                            ...msg,
                            otherId,
                            otherProfile,
                            unread: (!isSender && !msg.read) ? 1 : 0
                        })
                    } else {
                        const existing = threadMap.get(threadKey)
                        if (!isSender && !msg.read) {
                            existing.unread += 1
                        }
                    }
                })

                setConversations(Array.from(threadMap.values()))
            }
            setLoading(false)
        }

        fetchConversations()
    }, [userId])

    if (loading) {
        return <div className="p-12 text-center text-gray-500 font-bold animate-pulse">Loading messages...</div>
    }

    if (conversations.length === 0) {
        return (
            <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 text-center animate-in fade-in duration-300">
                <MessageSquare className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900">Your Inbox is Empty</h3>
                <p className="text-gray-500 font-medium mt-2">
                    Message an owner or student, and your conversation will appear here.
                </p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 gap-2 animate-in fade-in duration-300">
            {conversations.map(conv => (
                <Link 
                    key={`${conv.otherId}_${conv.room_id}`}
                    href={`/messages/${conv.otherId}?room=${conv.room_id}`}
                    className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-all hover:-translate-y-0.5"
                >
                    <div className="w-14 h-14 rounded-full border border-gray-200 bg-gray-100 flex-shrink-0 bg-cover bg-center flex items-center justify-center overflow-hidden" style={{backgroundImage: `url(${conv.otherProfile?.profile_image || ''})`}}>
                        {!conv.otherProfile?.profile_image && <User className="w-6 h-6 text-gray-400" />}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline mb-1">
                            <h4 className="text-lg font-bold text-gray-900 truncate pr-2">{conv.otherProfile?.full_name || 'Kanelijo User'}</h4>
                            <span className="text-xs text-gray-400 font-medium whitespace-nowrap">
                                {new Date(conv.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                        </div>
                        
                        <p className="text-xs font-black text-[#E83A30] uppercase inline-block mb-1 bg-orange-50 px-2 py-0.5 rounded">
                            {conv.room?.title || 'General'}
                        </p>
                        
                        <p className={`text-sm truncate w-full ${conv.unread > 0 ? 'font-black text-gray-900' : 'text-gray-500 font-medium'}`}>
                            {conv.sender_id === userId ? 'You: ' : ''}{conv.content}
                        </p>
                    </div>

                    {conv.unread > 0 && (
                        <div className="w-6 h-6 bg-[#E83A30] text-white rounded-full flex items-center justify-center text-xs font-black shadow-sm">
                            {conv.unread}
                        </div>
                    )}
                </Link>
            ))}
        </div>
    )
}
