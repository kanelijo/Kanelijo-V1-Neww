'use client'

import { useState, useEffect, useRef } from 'react'
import { sendNetworkMessage } from '@/app/network/actions'
import { Send, MapPin, CalendarClock, Loader2, CheckCircle2 } from 'lucide-react'

export function ChatInterface({ 
    receiverId, 
    receiverName, 
    initialMessages, 
    currentUserId 
}: { 
    receiverId: string, 
    receiverName: string, 
    initialMessages: any[], 
    currentUserId: string 
}) {
    const [messages, setMessages] = useState<any[]>(initialMessages)
    const [content, setContent] = useState('')
    const [isSending, setIsSending] = useState(false)
    const [drawerOpen, setDrawerOpen] = useState(false)

    // Meeting Fixer State
    const [meetingDate, setMeetingDate] = useState('')
    const [meetingTime, setMeetingTime] = useState('')
    const [meetingLocation, setMeetingLocation] = useState('')
    const [isSendingMeeting, setIsSendingMeeting] = useState(false)

    const endOfMessagesRef = useRef<HTMLDivElement>(null)

    // Scroll to bottom on default load or new message
    useEffect(() => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    // Notice: Due to the complexity of Supabase Realtime client configuration, 
    // for this MVP trial we rely on manual refresh or server action revalidation.

    const handleSendText = async () => {
        if (!content.trim()) return
        
        setIsSending(true)
        const tempMsg = {
            id: 'temp-' + Date.now(),
            sender_id: currentUserId,
            receiver_id: receiverId,
            content: content.trim(),
            created_at: new Date().toISOString()
        }
        
        // Optimistic UI Update
        setMessages(prev => [...prev, tempMsg])
        setContent('')

        try {
            await sendNetworkMessage(receiverId, tempMsg.content)
            // Server revalidates internally via action
        } catch (e: any) {
            alert('Failed to send text: ' + e.message)
            // Rollback optimistic update
            setMessages(prev => prev.filter(m => m.id !== tempMsg.id))
        } finally {
            setIsSending(false)
        }
    }

    const handleSendMeeting = async () => {
        if (!meetingDate || !meetingTime || !meetingLocation.trim()) {
            alert("Please complete the meeting invitation fields.")
            return
        }

        setIsSendingMeeting(true)
        const inviteText = `Meeting Invite: ${meetingLocation} on ${meetingDate} at ${meetingTime}`
        
        const tempMsg = {
            id: 'temp-meet-' + Date.now(),
            sender_id: currentUserId,
            receiver_id: receiverId,
            content: inviteText,
            is_meeting_invite: true,
            meeting_date: meetingDate,
            meeting_time: meetingTime,
            meeting_location: meetingLocation,
            meeting_status: 'pending',
            created_at: new Date().toISOString()
        }

        setMessages(prev => [...prev, tempMsg])
        setDrawerOpen(false)

        try {
            await sendNetworkMessage(receiverId, inviteText, true, {
                date: meetingDate,
                time: meetingTime,
                location: meetingLocation
            })
        } catch (e: any) {
            alert('Failed to send invite: ' + e.message)
            setMessages(prev => prev.filter(m => m.id !== tempMsg.id))
        } finally {
            setIsSendingMeeting(false)
            setMeetingLocation('')
            setMeetingDate('')
            setMeetingTime('')
        }
    }

    return (
        <div className="flex flex-col h-[70vh] bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden relative">
            {/* Header */}
            <div className="bg-gray-900 border-b border-gray-800 p-4 px-6 flex items-center justify-between z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-orange-500/20 flex flex-col items-center justify-center text-orange-400 font-black font-serif border border-orange-500/50">
                        {receiverName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h3 className="font-bold text-white leading-tight">{receiverName}</h3>
                        <p className="text-xs text-gray-400 font-medium">Founder Connect</p>
                    </div>
                </div>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#FDFDFD] space-y-6">
                {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 bg-blue-50 rounded-full flex flex-col items-center justify-center mb-4">
                            <Send className="w-8 h-8 text-blue-300 ml-1" />
                        </div>
                        <h4 className="font-bold text-gray-900">Start the conversation!</h4>
                        <p className="text-sm text-gray-500 max-w-xs mt-1">Introduce yourself and propose an idea or meeting.</p>
                    </div>
                )}

                {messages.map((msg) => {
                    const isMe = msg.sender_id === currentUserId
                    
                    return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            {msg.is_meeting_invite ? (
                                /* Meeting Invite Card Template */
                                <div className={`max-w-sm rounded-[1.5rem] p-5 shadow-sm border ${isMe ? 'bg-orange-50 border-orange-100 text-orange-900 rounded-br-sm' : 'bg-white border-gray-200 text-gray-900 rounded-bl-sm'}`}>
                                    <div className="flex items-center gap-2 mb-3">
                                        <CalendarClock className={`w-5 h-5 ${isMe ? 'text-orange-500' : 'text-blue-500'}`} />
                                        <h4 className="font-black">Meeting Invitation</h4>
                                    </div>
                                    <div className="space-y-3 mt-4">
                                        <div className="flex items-start gap-2 bg-white/60 p-2.5 rounded-xl border border-black/5">
                                            <CalendarClock className="w-4 h-4 text-gray-400 mt-0.5" />
                                            <div>
                                                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest leading-none mb-1">Time</p>
                                                <p className="text-sm font-bold">{msg.meeting_date} @ {msg.meeting_time}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-2 bg-white/60 p-2.5 rounded-xl border border-black/5">
                                            <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                                            <div>
                                                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest leading-none mb-1">Location</p>
                                                <p className="text-sm font-bold">{msg.meeting_location}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-black/5 flex items-center justify-between text-xs font-bold">
                                        <span className={`px-2.5 py-1 rounded-md uppercase tracking-wider ${msg.meeting_status === 'accepted' ? 'bg-green-100 text-green-700' : 'bg-black/5 text-black/50'}`}>
                                            STATUS: {msg.meeting_status || 'PENDING'}
                                        </span>
                                        {!isMe && msg.meeting_status === 'pending' && (
                                            <button className="text-[#E83A30] hover:underline">Accept Invite</button> /* UI Placeholder for MVP */
                                        )}
                                    </div>
                                </div>
                            ) : (
                                /* Normal Message Template */
                                <div className={`max-w-[75%] px-5 py-3.5 rounded-[1.5rem] shadow-sm text-sm font-medium leading-relaxed ${
                                    isMe 
                                    ? 'bg-gray-900 text-white rounded-br-sm' 
                                    : 'bg-white border border-gray-200 text-gray-900 rounded-bl-sm'
                                }`}>
                                    {msg.content}
                                </div>
                            )}
                        </div>
                    )
                })}
                <div ref={endOfMessagesRef} />
            </div>

            {/* Input Engine */}
            <div className="bg-white border-t border-gray-100 p-4 relative z-20">
                {drawerOpen && (
                    <div className="absolute bottom-[calc(100%+10px)] left-4 right-4 bg-white border border-gray-200 p-5 rounded-2xl shadow-2xl animate-in slide-in-from-bottom-2">
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="font-bold text-gray-900 flex items-center gap-2"><MapPin className="w-4 h-4 text-orange-500"/> Schedule Meeting Fixer</h4>
                            <button onClick={() => setDrawerOpen(false)} className="text-gray-400 hover:text-gray-600"><CheckCircle2 className="w-5 h-5"/></button>
                        </div>
                        <div className="grid grid-cols-2 gap-3 mb-3">
                            <input type="date" value={meetingDate} onChange={e=>setMeetingDate(e.target.value)} className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
                            <input type="time" value={meetingTime} onChange={e=>setMeetingTime(e.target.value)} className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
                        </div>
                        <input type="text" placeholder="Physical Location in Sehore e.g. 'Bawarchi Cafe'" value={meetingLocation} onChange={e=>setMeetingLocation(e.target.value)} className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm mb-3" />
                        <button onClick={handleSendMeeting} disabled={isSendingMeeting} className="w-full bg-[#E83A30] text-white font-bold py-2 rounded-lg text-sm">Deploy Invite</button>
                    </div>
                )}

                <div className="flex items-end gap-2">
                    <button 
                        onClick={() => setDrawerOpen(!drawerOpen)}
                        className={`w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-xl transition-colors border ${drawerOpen ? 'bg-orange-50 border-orange-200 text-orange-600' : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100'}`}
                    >
                        <CalendarClock className="w-5 h-5" />
                    </button>
                    <textarea 
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        placeholder="Message..."
                        className="flex-1 bg-gray-50 border border-gray-200 px-4 py-3.5 rounded-2xl resize-none h-12 max-h-32 min-h-[48px] focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white text-sm font-medium"
                        onKeyDown={e => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault()
                                handleSendText()
                            }
                        }}
                    />
                    <button 
                        onClick={handleSendText}
                        disabled={isSending || !content.trim()}
                        className="w-12 h-12 flex-shrink-0 bg-gray-900 hover:bg-black text-white rounded-xl flex items-center justify-center transition-all disabled:opacity-50"
                    >
                        {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-1" />}
                    </button>
                </div>
            </div>
        </div>
    )
}
