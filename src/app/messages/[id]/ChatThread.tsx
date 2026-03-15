'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Send, ArrowLeft, Shield } from 'lucide-react'
import Link from 'next/link'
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
    const [isSending, setIsSending] = useState(false)
    
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
        messagesEndRef.current?.scrollIntoView({ behavior })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    useEffect(() => {
        const loadChatData = async () => {
            const [profileResult, roomResult, msgsResult] = await Promise.all([
                supabase.from('profiles').select('*').eq('id', otherUserId).single(),
                supabase.from('rooms').select('id, title, images').eq('id', roomId).single(),
                supabase
                    .from('messages')
                    .select('*')
                    .eq('room_id', roomId)
                    .or(`and(sender_id.eq.${currentUser.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${currentUser.id})`)
                    .order('created_at', { ascending: true })
            ])

            if (profileResult.data) setOtherProfile(profileResult.data)
            if (roomResult.data) setRoom(roomResult.data)
            
            if (msgsResult.data) {
                setMessages(msgsResult.data)
                // Mark received unread messages as read
                const unreadIds = msgsResult.data
                    .filter((m: any) => m.receiver_id === currentUser.id && !m.read)
                    .map((m: any) => m.id)
                if (unreadIds.length > 0) {
                    supabase.from('messages').update({ read: true }).in('id', unreadIds).then()
                }
            }
            setLoading(false)
            // Scroll to bottom instantly after initial load
            setTimeout(() => scrollToBottom('instant'), 100)
        }

        loadChatData()

        // Realtime Subscription
        const channel = supabase
            .channel(`chat_${roomId}_${currentUser.id}`)
            .on('postgres_changes', { 
                event: 'INSERT', 
                schema: 'public', 
                table: 'messages',
                filter: `room_id=eq.${roomId}`
            }, (payload) => {
                const newMsg = payload.new as any
                const isThisConversation = 
                    (newMsg.sender_id === currentUser.id && newMsg.receiver_id === otherUserId) ||
                    (newMsg.sender_id === otherUserId && newMsg.receiver_id === currentUser.id)
                
                if (isThisConversation) {
                    // Only add incoming messages from the OTHER user via realtime
                    // (our own sent messages are added optimistically)
                    if (newMsg.sender_id === otherUserId) {
                        setMessages(prev => [...prev, newMsg])
                    }
                    // Mark as read immediately if received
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

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault()
        const trimmed = newMessage.trim()
        if (!trimmed || isSending) return

        // OPTIMISTIC UPDATE - add message instantly to UI
        const optimisticMsg = {
            id: `optimistic-${Date.now()}`,
            sender_id: currentUser.id,
            receiver_id: otherUserId,
            room_id: roomId,
            content: trimmed,
            created_at: new Date().toISOString(),
            read: false,
            optimistic: true
        }

        setMessages(prev => [...prev, optimisticMsg])
        setNewMessage('')
        inputRef.current?.focus()

        setIsSending(true)
        const { error } = await supabase
            .from('messages')
            .insert({
                sender_id: currentUser.id,
                receiver_id: otherUserId,
                room_id: roomId,
                content: trimmed
            })
        setIsSending(false)

        if (error) {
            // Remove optimistic message on failure
            setMessages(prev => prev.filter(m => m.id !== optimisticMsg.id))
            alert('Failed to send message. Check your connection.')
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    if (loading) {
        return (
            <div className="fixed inset-0 bg-white flex flex-col items-center justify-center gap-3 z-50">
                <div className="w-8 h-8 rounded-full border-3 border-gray-200 border-t-gray-900 animate-spin"></div>
                <p className="text-gray-500 font-medium text-sm">Loading chat...</p>
            </div>
        )
    }

    return (
        <div className="fixed inset-0 bg-gray-50 flex flex-col z-50 overflow-hidden">
            
            {/* ── Chat Header ── */}
            <div className="bg-white border-b border-gray-100 shadow-sm flex-shrink-0">
                <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
                    <button 
                        onClick={() => router.back()} 
                        className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
                        aria-label="Go back"
                    >
                        <ArrowLeft className="w-5 h-5 text-gray-700" />
                    </button>

                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div 
                            className="w-9 h-9 rounded-full bg-gray-200 border border-gray-100 flex-shrink-0 bg-cover bg-center"
                            style={{ backgroundImage: `url(${otherProfile?.profile_image || ''})` }}
                        />
                        <div className="min-w-0">
                            <p className="font-bold text-gray-900 text-sm leading-tight truncate">
                                {otherProfile?.full_name || 'Kanelijo User'}
                            </p>
                            {otherProfile?.role === 'owner' && (
                                <span className="text-[10px] font-bold text-green-600 flex items-center gap-0.5">
                                    <Shield className="w-3 h-3" /> Verified Owner
                                </span>
                            )}
                        </div>
                    </div>

                    {room && (
                        <Link 
                            href={`/rooms/${room.id}`}
                            className="flex items-center gap-2 flex-shrink-0 text-right hover:opacity-80 transition-opacity"
                        >
                            <div className="text-right hidden xs:block">
                                <p className="text-[10px] font-black text-[#E83A30] uppercase">Room</p>
                                <p className="text-xs font-bold text-gray-700 truncate max-w-[90px]">{room.title}</p>
                            </div>
                            {room.images?.[0] && (
                                <div 
                                    className="w-9 h-9 rounded-lg bg-gray-200 bg-cover bg-center flex-shrink-0 overflow-hidden"
                                    style={{ backgroundImage: `url(${room.images[0]})` }}
                                />
                            )}
                        </Link>
                    )}
                </div>
            </div>

            {/* ── Messages Area ── */}
            <div className="flex-1 overflow-y-auto px-4 py-4 max-w-2xl w-full mx-auto">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 gap-2">
                        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-2">
                            <Send className="w-5 h-5 text-gray-400 -rotate-45" />
                        </div>
                        <p className="font-bold text-gray-700">Start the conversation</p>
                        <p className="text-sm">Messages are private between you and this person.</p>
                    </div>
                ) : (
                    <div className="space-y-1 pb-2">
                        {messages.map((msg, index) => {
                            const isMe = msg.sender_id === currentUser.id
                            const prevMsg = messages[index - 1]
                            const showTimestamp = !prevMsg || 
                                (new Date(msg.created_at).getTime() - new Date(prevMsg.created_at).getTime()) > 5 * 60 * 1000

                            return (
                                <div key={msg.id}>
                                    {showTimestamp && (
                                        <div className="flex justify-center my-3">
                                            <span className="text-[10px] text-gray-400 bg-gray-100 px-3 py-1 rounded-full font-medium">
                                                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    )}
                                    <div className={`flex ${isMe ? 'justify-end' : 'justify-start'} mb-0.5`}>
                                        <div className={`
                                            max-w-[78%] px-4 py-2.5 text-sm leading-relaxed
                                            ${isMe 
                                                ? 'bg-gray-900 text-white rounded-2xl rounded-br-sm' 
                                                : 'bg-white text-gray-900 rounded-2xl rounded-bl-sm border border-gray-100 shadow-sm'
                                            }
                                            ${msg.optimistic ? 'opacity-75' : ''}
                                        `}>
                                            {msg.content}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                        <div ref={messagesEndRef} className="h-1" />
                    </div>
                )}
            </div>

            {/* ── Message Input ── */}
            <div className="bg-white border-t border-gray-100 flex-shrink-0 safe-area-pb">
                <div className="max-w-2xl mx-auto px-3 py-3">
                    <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-full pr-1.5 pl-4 focus-within:border-gray-400 transition-colors">
                        <input
                            ref={inputRef}
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Type a message..."
                            className="flex-1 bg-transparent py-2.5 text-sm outline-none text-gray-900 placeholder:text-gray-400 min-w-0"
                            autoComplete="off"
                        />
                        <button 
                            onClick={() => handleSend()}
                            disabled={!newMessage.trim() || isSending}
                            className="w-9 h-9 rounded-full bg-gray-900 text-white flex items-center justify-center disabled:opacity-40 hover:bg-black transition-all active:scale-95 flex-shrink-0 shadow-sm"
                            aria-label="Send message"
                        >
                            <Send className="w-4 h-4 -rotate-45 ml-0.5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
