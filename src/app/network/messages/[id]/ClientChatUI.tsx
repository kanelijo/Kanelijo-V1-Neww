'use client'

import { useState, useEffect, useRef } from 'react'
import { sendNetworkMessage } from '@/app/network/actions'
import { Send, MapPin, CalendarClock, Loader2, CheckCircle2, X, Briefcase, Globe, Instagram, Youtube, Phone, Image as ImageIcon } from 'lucide-react'

// Chat wallpaper SVG pattern — Kanelijo themed icons
const ChatWallpaper = () => (
    <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <pattern id="chatPattern" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
                {/* Lightbulb - Ideas */}
                <text x="10" y="25" fontSize="18">💡</text>
                {/* Rocket - Startups */}
                <text x="70" y="20" fontSize="16">🚀</text>
                {/* Handshake - Collaboration */}
                <text x="30" y="60" fontSize="14">🤝</text>
                {/* Code - Development */}
                <text x="85" y="55" fontSize="16">⚡</text>
                {/* Building - Business */}
                <text x="5" y="95" fontSize="14">🏗️</text>
                {/* Target - Goals */}
                <text x="55" y="100" fontSize="16">🎯</text>
                {/* Book - Learning */}
                <text x="100" y="90" fontSize="14">📚</text>
            </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#chatPattern)" />
    </svg>
)

export function ChatInterface({ 
    receiverId, 
    receiverName,
    receiverProfile,
    initialMessages, 
    currentUserId 
}: { 
    receiverId: string, 
    receiverName: string, 
    receiverProfile?: any,
    initialMessages: any[], 
    currentUserId: string 
}) {
    const [messages, setMessages] = useState<any[]>(initialMessages)
    const [content, setContent] = useState('')
    const [isSending, setIsSending] = useState(false)
    const [isUploadingImage, setIsUploadingImage] = useState(false)
    const [drawerOpen, setDrawerOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [meetingDate, setMeetingDate] = useState('')
    const [meetingTime, setMeetingTime] = useState('')
    const [meetingLocation, setMeetingLocation] = useState('')
    const [isSendingMeeting, setIsSendingMeeting] = useState(false)

    const endOfMessagesRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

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
        
        setMessages(prev => [...prev, tempMsg])
        setContent('')

        const result = await sendNetworkMessage(receiverId, tempMsg.content)
        if (!result.success) {
            alert(result.error || 'Failed to send message.')
            setMessages(prev => prev.filter(m => m.id !== tempMsg.id))
        }
        setIsSending(false)
    }

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setIsUploadingImage(true)
        try {
            // Get signature and credentials from our secure endpoint
            const signRes = await fetch('/api/cloudinary-sign?folder=chat-images')
            if (!signRes.ok) throw new Error('Failed to get signature')
            const { signature, timestamp, apiKey, cloudName, folder } = await signRes.json()

            // Upload directly from browser to Cloudinary
            const uploadData = new FormData()
            uploadData.append('file', file)
            uploadData.append('api_key', apiKey)
            uploadData.append('timestamp', timestamp)
            uploadData.append('signature', signature)
            uploadData.append('folder', folder)

            const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                method: 'POST',
                body: uploadData
            })

            if (!uploadRes.ok) throw new Error('Cloudinary upload failed')
            const result = await uploadRes.json()
            const imageUrl = result.secure_url

            // Send image message
            const tempMsg = {
                id: 'temp-img-' + Date.now(),
                sender_id: currentUserId,
                receiver_id: receiverId,
                content: '[IMAGE]' + imageUrl,
                created_at: new Date().toISOString()
            }
            
            setMessages(prev => [...prev, tempMsg])

            const msgResult = await sendNetworkMessage(receiverId, tempMsg.content)
            if (!msgResult.success) {
                alert(msgResult.error || 'Failed to send image message.')
                setMessages(prev => prev.filter(m => m.id !== tempMsg.id))
            }
        } catch (error) {
            console.error('Image upload error:', error)
            alert('Failed to upload image. Please try again.')
        } finally {
            setIsUploadingImage(false)
            if (fileInputRef.current) fileInputRef.current.value = ''
        }
    }

    const handleSendMeeting = async () => {
        if (!meetingDate || !meetingTime || !meetingLocation.trim()) {
            alert("Please fill all meeting fields.")
            return
        }

        setIsSendingMeeting(true)
        const inviteText = `📍 Meeting Invite: ${meetingLocation} on ${meetingDate} at ${meetingTime}`
        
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

        const result = await sendNetworkMessage(receiverId, inviteText, true, {
            date: meetingDate,
            time: meetingTime,
            location: meetingLocation
        })
        if (!result.success) {
            alert(result.error || 'Failed to send invite.')
            setMessages(prev => prev.filter(m => m.id !== tempMsg.id))
        }
        setIsSendingMeeting(false)
        setMeetingLocation('')
        setMeetingDate('')
        setMeetingTime('')
    }

    return (
        <>
        {/* Profile Drawer Overlay */}
        {profileOpen && receiverProfile && (
            <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-20 p-4" onClick={() => setProfileOpen(false)}>
                <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden animate-in slide-in-from-top-4 duration-300" onClick={e => e.stopPropagation()}>
                    <div className="bg-gray-900 p-6 pb-16 relative">
                        <button onClick={() => setProfileOpen(false)} className="absolute top-4 right-4 text-white/60 hover:text-white">
                            <X className="w-5 h-5" />
                        </button>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Founder Profile</p>
                    </div>
                    <div className="px-6 -mt-10 relative z-10">
                        <div className="w-20 h-20 rounded-2xl bg-white border-4 border-white shadow-lg overflow-hidden">
                            {receiverProfile.avatar_url ? (
                                <img src={receiverProfile.avatar_url} className="w-full h-full object-cover" alt={receiverName} />
                            ) : (
                                <div className="w-full h-full bg-orange-100 flex items-center justify-center text-orange-600 font-black text-2xl">
                                    {receiverName.charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="p-6 pt-3">
                        <h3 className="text-xl font-black text-gray-900">{receiverProfile.full_name}</h3>
                        <span className="inline-block mt-1 px-2.5 py-0.5 bg-gray-900 text-white text-[10px] uppercase font-black tracking-widest rounded-md">
                            {receiverProfile.role_category}
                        </span>
                        
                        {receiverProfile.bio && <p className="mt-4 text-sm text-gray-600 leading-relaxed">{receiverProfile.bio}</p>}
                        
                        {receiverProfile.looking_for && (
                            <div className="mt-4 p-3 bg-orange-50 rounded-xl border border-orange-100 flex items-start gap-2">
                                <Briefcase className="w-4 h-4 text-orange-500 mt-0.5" />
                                <div>
                                    <p className="text-[10px] font-bold text-orange-800 uppercase tracking-wider">Looking For</p>
                                    <p className="text-xs font-medium text-orange-700">{receiverProfile.looking_for}</p>
                                </div>
                            </div>
                        )}

                        {receiverProfile.skills?.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-1.5">
                                {receiverProfile.skills.map((s: string, i: number) => (
                                    <span key={i} className="px-2 py-1 bg-gray-100 text-gray-600 text-[10px] font-bold uppercase rounded-md">{s}</span>
                                ))}
                            </div>
                        )}

                        {/* Social Links */}
                        <div className="mt-5 pt-4 border-t border-gray-100 space-y-2">
                            {receiverProfile.whatsapp_number && (
                                <a href={`https://wa.me/${receiverProfile.whatsapp_number.replace(/[^0-9]/g,'')}`} target="_blank" rel="noopener noreferrer"
                                    className="flex items-center gap-3 p-2.5 bg-green-50 rounded-xl text-sm font-medium text-green-700 hover:bg-green-100 transition-colors">
                                    <Phone className="w-4 h-4 text-green-600" /> {receiverProfile.whatsapp_number}
                                </a>
                            )}
                            {receiverProfile.instagram_handle && (
                                <a href={`https://instagram.com/${receiverProfile.instagram_handle.replace('@','')}`} target="_blank" rel="noopener noreferrer"
                                    className="flex items-center gap-3 p-2.5 bg-pink-50 rounded-xl text-sm font-medium text-pink-700 hover:bg-pink-100 transition-colors">
                                    <Instagram className="w-4 h-4 text-pink-600" /> {receiverProfile.instagram_handle}
                                </a>
                            )}
                            {receiverProfile.linkedin_url && (
                                <a href={receiverProfile.linkedin_url} target="_blank" rel="noopener noreferrer"
                                    className="flex items-center gap-3 p-2.5 bg-blue-50 rounded-xl text-sm font-medium text-blue-700 hover:bg-blue-100 transition-colors">
                                    <span className="font-serif font-black text-[#0A66C2]">in</span> LinkedIn
                                </a>
                            )}
                            {receiverProfile.youtube_url && (
                                <a href={receiverProfile.youtube_url} target="_blank" rel="noopener noreferrer"
                                    className="flex items-center gap-3 p-2.5 bg-red-50 rounded-xl text-sm font-medium text-red-700 hover:bg-red-100 transition-colors">
                                    <Youtube className="w-4 h-4 text-red-600" /> YouTube
                                </a>
                            )}
                            {receiverProfile.portfolio_url && (
                                <a href={receiverProfile.portfolio_url} target="_blank" rel="noopener noreferrer"
                                    className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors">
                                    <Globe className="w-4 h-4 text-gray-500" /> {receiverProfile.portfolio_url}
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        )}

        <div className="flex flex-col h-full bg-white overflow-hidden relative">
            {/* Header — Clickable to open profile */}
            <div className="bg-gray-900 border-b border-gray-800 p-4 px-6 flex items-center justify-between z-10 cursor-pointer hover:bg-gray-800 transition-colors"
                 onClick={() => setProfileOpen(true)}>
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400 font-black text-sm border border-orange-500/50 overflow-hidden">
                        {receiverProfile?.avatar_url ? (
                            <img src={receiverProfile.avatar_url} className="w-full h-full object-cover" alt="" />
                        ) : receiverName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h3 className="font-bold text-white leading-tight">{receiverName}</h3>
                        <p className="text-xs text-gray-400 font-medium">{receiverProfile?.role_category || 'Founder'} · Tap for info</p>
                    </div>
                </div>
            </div>

            {/* Chat Body with Wallpaper */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#ECE5DD] space-y-4 relative">
                <ChatWallpaper />
                <div className="relative z-10 space-y-4">
                    {messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center text-center py-20">
                            <div className="w-16 h-16 bg-white/80 rounded-full flex items-center justify-center mb-4 shadow-sm">
                                <Send className="w-8 h-8 text-gray-400 ml-1" />
                            </div>
                            <h4 className="font-bold text-gray-700">Start the conversation!</h4>
                            <p className="text-sm text-gray-500 max-w-xs mt-1">Introduce yourself and propose an idea or meeting.</p>
                        </div>
                    )}

                    {messages.map((msg) => {
                        const isMe = msg.sender_id === currentUserId
                        
                        return (
                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                {msg.is_meeting_invite ? (
                                    <div className={`max-w-[85%] sm:max-w-sm rounded-2xl p-4 shadow-sm border ${isMe ? 'bg-orange-50 border-orange-100 text-orange-900 rounded-br-sm' : 'bg-white border-gray-200 text-gray-900 rounded-bl-sm'}`}>
                                        <div className="flex items-center gap-2 mb-3">
                                            <CalendarClock className={`w-5 h-5 ${isMe ? 'text-orange-500' : 'text-blue-500'}`} />
                                            <h4 className="font-black text-sm">Meeting Invitation</h4>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex items-start gap-2 bg-white/60 p-2 rounded-lg border border-black/5">
                                                <CalendarClock className="w-3.5 h-3.5 text-gray-400 mt-0.5" />
                                                <p className="text-xs font-bold">{msg.meeting_date} @ {msg.meeting_time}</p>
                                            </div>
                                            <div className="flex items-start gap-2 bg-white/60 p-2 rounded-lg border border-black/5">
                                                <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5" />
                                                <p className="text-xs font-bold">{msg.meeting_location}</p>
                                            </div>
                                        </div>
                                        <div className="mt-3 pt-3 border-t border-black/5">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${msg.meeting_status === 'accepted' ? 'bg-green-100 text-green-700' : 'bg-black/5 text-black/40'}`}>
                                                {msg.meeting_status || 'PENDING'}
                                            </span>
                                        </div>
                                    </div>
                                ) : msg.content.startsWith('[IMAGE]') ? (
                                    <div className={`max-w-[70%] sm:max-w-xs p-1.5 rounded-2xl shadow-sm ${
                                        isMe 
                                        ? 'bg-[#DCF8C6] rounded-br-sm' 
                                        : 'bg-white rounded-bl-sm'
                                    }`}>
                                        <a href={msg.content.replace('[IMAGE]', '')} target="_blank" rel="noopener noreferrer">
                                            <img 
                                                src={msg.content.replace('[IMAGE]', '')} 
                                                alt="Shared Image" 
                                                className="w-full h-auto rounded-xl max-h-64 object-cover cursor-zoom-in border border-black/5"
                                            />
                                        </a>
                                        <div className={`text-[10px] mt-1 pr-1 ${isMe ? 'text-green-800/40' : 'text-gray-400'} text-right`}>
                                            {new Date(msg.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                ) : (
                                    <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl shadow-sm text-sm font-medium leading-relaxed ${
                                        isMe 
                                        ? 'bg-[#DCF8C6] text-gray-900 rounded-br-sm' 
                                        : 'bg-white text-gray-900 rounded-bl-sm'
                                    }`}>
                                        {msg.content}
                                        <div className={`text-[10px] mt-1 ${isMe ? 'text-green-800/40' : 'text-gray-400'} text-right`}>
                                            {new Date(msg.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                    <div ref={endOfMessagesRef} />
                </div>
            </div>

            {/* Input Engine */}
            <div className="bg-[#F0F0F0] border-t border-gray-200 p-3 relative z-20">
                {drawerOpen && (
                    <div className="absolute bottom-[calc(100%+8px)] left-3 right-3 bg-white border border-gray-200 p-4 rounded-2xl shadow-2xl">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2"><MapPin className="w-4 h-4 text-orange-500"/> Schedule Meetup</h4>
                            <button onClick={() => setDrawerOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4"/></button>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mb-2">
                            <input type="date" value={meetingDate} onChange={e=>setMeetingDate(e.target.value)} className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
                            <input type="time" value={meetingTime} onChange={e=>setMeetingTime(e.target.value)} className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
                        </div>
                        <input type="text" placeholder="Location e.g. Bawarchi Cafe, Sehore" value={meetingLocation} onChange={e=>setMeetingLocation(e.target.value)} className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm mb-2" />
                        <button onClick={handleSendMeeting} disabled={isSendingMeeting} className="w-full bg-[#E83A30] text-white font-bold py-2 rounded-lg text-sm">
                            {isSendingMeeting ? 'Sending...' : 'Send Invite'}
                        </button>
                    </div>
                )}

                <div className="flex items-end gap-2">
                    <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        ref={fileInputRef} 
                        onChange={handleImageUpload} 
                    />
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingImage}
                        className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-full transition-colors bg-white text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                        title="Share Image"
                    >
                        {isUploadingImage ? <Loader2 className="w-5 h-5 animate-spin text-orange-500" /> : <ImageIcon className="w-5 h-5" />}
                    </button>
                    <button 
                        onClick={() => setDrawerOpen(!drawerOpen)}
                        className={`w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-full transition-colors ${drawerOpen ? 'bg-orange-100 text-orange-600' : 'bg-white text-gray-500 hover:bg-gray-100'}`}
                    >
                        <CalendarClock className="w-5 h-5" />
                    </button>
                    <textarea 
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 bg-white border border-gray-200 px-4 py-2.5 rounded-3xl resize-none h-10 max-h-32 min-h-[40px] focus:outline-none text-sm font-medium"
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
                        className="w-10 h-10 flex-shrink-0 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-full flex items-center justify-center transition-all disabled:opacity-50"
                    >
                        {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 ml-0.5" />}
                    </button>
                </div>
            </div>
        </div>
        </>
    )
}
