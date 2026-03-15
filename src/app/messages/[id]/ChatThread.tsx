'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Send, ArrowLeft, Home, Shield } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

export default function ChatThread({ 
    otherUserId, 
    roomId, 
    currentUser 
}: { 
    otherUserId: string, 
    roomId: string, 
    currentUser: any 
}) {
    const supabase = createClient()
    const router = useRouter()
    
    const [messages, setMessages] = useState<any[]>([])
    const [newMessage, setNewMessage] = useState('')
    const [otherProfile, setOtherProfile] = useState<any>(null)
    const [room, setRoom] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    useEffect(() => {
        const loadChatData = async () => {
            // Fetch other user profile
            const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', otherUserId)
                .single()
            if (profile) setOtherProfile(profile)

            // Fetch room context
            const { data: roomData } = await supabase
                .from('rooms')
                .select('*')
                .eq('id', roomId)
                .single()
            if (roomData) setRoom(roomData)

            // Fetch messages
            const { data: msgs } = await supabase
                .from('messages')
                .select('*')
                .eq('room_id', roomId)
                .or(`and(sender_id.eq.${currentUser.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${currentUser.id})`)
                .order('created_at', { ascending: true })
            
            if (msgs) {
                setMessages(msgs)
                // Mark unread as read
                const unreadIds = msgs.filter((m: any) => m.receiver_id === currentUser.id && !m.read).map((m: any) => m.id)
                if (unreadIds.length > 0) {
                    await supabase.from('messages').update({ read: true }).in('id', unreadIds)
                }
            }
            setLoading(false)
        }

        loadChatData()

        // Realtime Subscription
        const channel = supabase.channel(`chat_${roomId}`)
            .on('postgres_changes', { 
                event: 'INSERT', 
                schema: 'public', 
                table: 'messages',
                filter: `room_id=eq.${roomId}`
            }, (payload) => {
                const newMsg = payload.new
                // Only add if it belongs to this conversation pair
                if (
                    (newMsg.sender_id === currentUser.id && newMsg.receiver_id === otherUserId) ||
                    (newMsg.sender_id === otherUserId && newMsg.receiver_id === currentUser.id)
                ) {
                    setMessages(prev => [...prev, newMsg])
                    // Mark as read if received while open
                    if (newMsg.receiver_id === currentUser.id) {
                        supabase.from('messages').update({ read: true }).eq('id', newMsg.id).then()
                    }
                }
            })
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [otherUserId, roomId, currentUser.id])

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newMessage.trim()) return

        const messageToSend = newMessage.trim()
        setNewMessage('') // Optimistic clear

        const { error } = await supabase
            .from('messages')
            .insert({
                sender_id: currentUser.id,
                receiver_id: otherUserId,
                room_id: roomId,
                content: messageToSend
            })

        if (error) {
            console.error('Failed to send message:', error)
            alert('Failed to send message.')
        }
    }

    if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center animate-pulse font-bold text-gray-400">Loading chat...</div>

    return (
        <div className="bg-gray-50 min-h-screen flex flex-col">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
                <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.back()} className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors">
                            <ArrowLeft className="w-5 h-5 text-gray-600" />
                        </button>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gray-200 border border-gray-100 overflow-hidden bg-cover bg-center" style={{backgroundImage: `url(${otherProfile?.profile_image || ''})`}}>
                            </div>
                            <div>
                                <h1 className="font-bold text-gray-900">{otherProfile?.full_name || 'Kanelijo User'}</h1>
                                {otherProfile?.role === 'owner' && (
                                    <span className="text-[10px] uppercase font-black tracking-wider text-green-600 border border-green-200 bg-green-50 px-2 py-0.5 rounded-full flex items-center inline-flex">
                                        <Shield className="w-3 h-3 mr-1" /> Verified Owner
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    {room && (
                        <Link href={`/rooms/${room.id}`} className="hidden sm:flex items-center justify-end gap-3 text-right group hover:opacity-80 transition-opacity">
                            <div className="max-w-[150px]">
                                <p className="text-xs font-black text-[#E83A30] uppercase">Property</p>
                                <p className="text-sm font-bold text-gray-900 truncate">{room.title}</p>
                            </div>
                            <div className="w-12 h-12 rounded-lg bg-gray-200 overflow-hidden">
                                <Image src={room.images?.[0] || '/placeholder.png'} alt={room.title} width={48} height={48} className="object-cover w-full h-full" />
                            </div>
                        </Link>
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 max-w-4xl mx-auto w-full p-4 overflow-y-auto pb-32">
                {messages.length === 0 ? (
                    <div className="text-center py-20 text-gray-500 font-medium">
                        Send a message to start the conversation securely on Kanelijo.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {messages.map((msg, index) => {
                            const isMe = msg.sender_id === currentUser.id
                            return (
                                <div key={msg.id || index} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                    <div className={`max-w-[75%] sm:max-w-[60%] px-4 py-3 rounded-2xl shadow-sm ${isMe ? 'bg-gradient-to-br from-[#E83A30] to-[#F0994E] text-white rounded-tr-sm' : 'bg-white border border-gray-200 text-gray-900 rounded-tl-sm'}`}>
                                        <p className="whitespace-pre-wrap word-break flex-wrap text-sm leading-relaxed">{msg.content}</p>
                                    </div>
                                    <span className="text-[10px] text-gray-400 font-medium mt-1 mx-1">
                                        {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </span>
                                </div>
                            )
                        })}
                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="bg-white border-t border-gray-200 fixed bottom-0 w-full">
                <div className="max-w-4xl mx-auto px-4 py-4">
                    <form onSubmit={handleSendMessage} className="flex items-center gap-3 bg-gray-50 p-2 rounded-full border border-gray-200 shadow-inner">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type a message..."
                            className="flex-1 bg-transparent px-4 py-2 outline-none text-gray-900"
                        />
                        <button 
                            type="submit" 
                            disabled={!newMessage.trim()}
                            className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center disabled:opacity-50 hover:bg-black transition-colors flex-shrink-0 shadow-md"
                        >
                            <Send className="w-5 h-5 -ml-0.5" />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}
