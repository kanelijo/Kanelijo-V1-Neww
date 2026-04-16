'use client'

import { useState, useEffect, useRef } from 'react'
import { sendNetworkMessage } from '@/app/build-team/actions'

export function ChatInterface({ receiverId, receiverName, receiverProfile, initialMessages, currentUserId }: {
    receiverId: string; receiverName: string; receiverProfile?: any; initialMessages: any[]; currentUserId: string
}) {
    const [messages, setMessages] = useState<any[]>(initialMessages)
    const [content, setContent] = useState('')
    const [isSending, setIsSending] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)
    const endRef = useRef<HTMLDivElement>(null)

    useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

    const handleSend = async () => {
        if (!content.trim()) return
        setIsSending(true)
        const temp = { id: 'temp-' + Date.now(), sender_id: currentUserId, receiver_id: receiverId, content: content.trim(), created_at: new Date().toISOString() }
        setMessages(prev => [...prev, temp]); setContent('')
        const result = await sendNetworkMessage(receiverId, temp.content)
        if (!result.success) { alert(result.error || 'Failed'); setMessages(prev => prev.filter(m => m.id !== temp.id)) }
        setIsSending(false)
    }

    return (
        <>
            {profileOpen && receiverProfile && (
                <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4" style={{ background: 'rgba(0,21,61,0.6)', backdropFilter: 'blur(12px)' }} onClick={() => setProfileOpen(false)}>
                    <div className="rounded-3xl max-w-md w-full overflow-hidden" style={{ background: '#ffffff', boxShadow: '0 32px 64px rgba(0,0,0,0.2)' }} onClick={e => e.stopPropagation()}>
                        <div className="p-6 pb-16 relative" style={{ background: 'linear-gradient(135deg, #00153d, #002867)' }}>
                            <button onClick={() => setProfileOpen(false)} className="absolute top-4 right-4 text-white/60 hover:text-white text-xl">✕</button>
                            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#44ddc1' }}>Founder Profile</p>
                        </div>
                        <div className="px-6 -mt-10 relative z-10">
                            <div className="w-20 h-20 rounded-2xl border-4 border-white overflow-hidden" style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}>
                                {receiverProfile.avatar_url ? <img src={receiverProfile.avatar_url} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center text-xl font-black" style={{ background: '#dae2ff', color: '#00153d' }}>{receiverName.charAt(0)}</div>}
                            </div>
                        </div>
                        <div className="p-6 pt-3">
                            <h3 className="text-xl font-bold" style={{ fontFamily: 'Manrope, sans-serif', color: '#1a1c1e' }}>{receiverProfile.full_name}</h3>
                            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase" style={{ background: '#dae2ff', color: '#00153d' }}>{receiverProfile.role_category}</span>
                            {receiverProfile.bio && <p className="mt-4 text-sm leading-relaxed" style={{ color: '#43474f' }}>{receiverProfile.bio}</p>}
                            {receiverProfile.skills?.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{receiverProfile.skills.map((s: string, i: number) => <span key={i} className="px-2 py-1 rounded-full text-[10px] font-bold" style={{ background: '#68fadd', color: '#00201a' }}>{s}</span>)}</div>}
                            {receiverProfile.whatsapp_number && <a href={`https://wa.me/${receiverProfile.whatsapp_number.replace(/[^0-9]/g,'')}`} target="_blank" rel="noopener noreferrer" className="block mt-4 p-3 rounded-xl text-sm font-medium" style={{ background: '#e8deff', color: '#1a1c1e' }}>📱 {receiverProfile.whatsapp_number}</a>}
                        </div>
                    </div>
                </div>
            )}

            <div className="flex flex-col h-[75vh] rounded-3xl overflow-hidden" style={{ background: '#ffffff', boxShadow: '0 20px 40px rgba(26,28,30,0.06)' }}>
                {/* Header */}
                <div className="p-4 px-6 flex items-center gap-3 cursor-pointer transition-colors" style={{ background: 'linear-gradient(135deg, #00153d, #002867)' }} onClick={() => setProfileOpen(true)}>
                    <div className="w-10 h-10 rounded-xl overflow-hidden" style={{ background: '#dae2ff' }}>
                        {receiverProfile?.avatar_url ? <img src={receiverProfile.avatar_url} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center font-bold text-sm" style={{ color: '#00153d' }}>{receiverName.charAt(0)}</div>}
                    </div>
                    <div>
                        <h3 className="font-bold text-sm" style={{ color: '#ffffff' }}>{receiverName}</h3>
                        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>{receiverProfile?.role_category || 'Founder'} · Tap for info</p>
                    </div>
                </div>

                {/* Chat Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-3" style={{ background: '#f3f3f6' }}>
                    {messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <p className="text-2xl mb-2">💬</p>
                            <p className="font-bold" style={{ color: '#1a1c1e' }}>Start the conversation</p>
                            <p className="text-sm" style={{ color: '#747780' }}>Say hello and share your idea!</p>
                        </div>
                    )}
                    {messages.map(msg => (
                        <div key={msg.id} className={`flex ${msg.sender_id === currentUserId ? 'justify-end' : 'justify-start'}`}>
                            <div className="max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed"
                                style={msg.sender_id === currentUserId
                                    ? { background: 'linear-gradient(135deg, #632ce5, #7c4dff)', color: '#ffffff', borderBottomRightRadius: '4px' }
                                    : { background: '#ffffff', color: '#1a1c1e', borderBottomLeftRadius: '4px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }
                                }>
                                {msg.content}
                                <div className="text-[10px] mt-1 text-right" style={{ opacity: 0.5 }}>
                                    {new Date(msg.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        </div>
                    ))}
                    <div ref={endRef} />
                </div>

                {/* Input */}
                <div className="p-3" style={{ background: '#eeeef0' }}>
                    <div className="flex items-end gap-2">
                        <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Type a message..."
                            className="flex-1 px-4 py-2.5 rounded-2xl resize-none h-10 max-h-32 min-h-[40px] text-sm font-medium focus:outline-none"
                            style={{ background: '#ffffff', color: '#1a1c1e', border: 'none' }}
                            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }} />
                        <button onClick={handleSend} disabled={isSending || !content.trim()}
                            className="w-10 h-10 flex-shrink-0 rounded-xl flex items-center justify-center transition-all disabled:opacity-50"
                            style={{ background: 'linear-gradient(135deg, #632ce5, #7c4dff)', color: '#ffffff' }}>
                            {isSending ? '...' : '→'}
                        </button>
                    </div>
                </div>
            </div>
        </>
    )
}
