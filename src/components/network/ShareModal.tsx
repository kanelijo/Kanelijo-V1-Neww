'use client'

import { useState } from 'react'
import { X, Copy, Check, Send, Link as LinkIcon } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

interface ShareModalProps {
    isOpen: boolean
    onClose: () => void
    shareType: 'post' | 'profile'
    shareId: string
    currentUserId?: string
    onShareComplete?: () => void
}

export default function ShareModal({ isOpen, onClose, shareType, shareId, currentUserId, onShareComplete }: ShareModalProps) {
    const [copied, setCopied] = useState(false)
    const [contacts, setContacts] = useState<any[]>([])
    const [sentTo, setSentTo] = useState<Set<string>>(new Set())
    const [loaded, setLoaded] = useState(false)
    const supabase = createClient()

    const shareUrl = typeof window !== 'undefined'
        ? `${window.location.origin}/network/${shareType === 'post' ? 'feed' : 'profile'}/${shareId}`
        : ''

    const loadContacts = async () => {
        if (loaded || !currentUserId) return
        // Get mutual connections
        const { data: following } = await supabase.from('zenza_connections').select('following_id').eq('follower_id', currentUserId)
        const followingIds = following?.map(f => f.following_id) || []
        if (followingIds.length > 0) {
            const { data: profiles } = await supabase.from('network_profiles').select('user_id, full_name, avatar_url, username').in('user_id', followingIds).limit(20)
            setContacts(profiles || [])
        }
        setLoaded(true)
    }

    if (isOpen && !loaded) loadContacts()

    if (!isOpen) return null

    const handleCopy = async () => {
        navigator.clipboard.writeText(shareUrl)
        setCopied(true)
        if (shareType === 'post') {
            const { incrementShare } = await import('@/app/network/feed/actions')
            await incrementShare(shareId)
            onShareComplete?.()
        }
        setTimeout(() => setCopied(false), 2000)
    }

    const handleSendToChat = async (targetUserId: string) => {
        if (!currentUserId) return
        const message = shareType === 'post' ? `Check out this post: ${shareUrl}` : `Check out this profile: ${shareUrl}`
        await supabase.from('network_messages').insert({
            sender_id: currentUserId, receiver_id: targetUserId, content: message,
        })
        setSentTo(prev => new Set([...prev, targetUserId]))
        if (shareType === 'post') {
            const { incrementShare } = await import('@/app/network/feed/actions')
            await incrementShare(shareId)
            onShareComplete?.()
        }
    }

    return (
        <div className="fixed inset-0 z-[100]">
            <div className="absolute inset-0 bg-black/50" onClick={onClose} />
            <div className="absolute bottom-0 left-0 right-0 bg-white dark:bg-[#1A1A1A] rounded-t-3xl max-h-[60vh] animate-in slide-in-from-bottom duration-300">
                <div className="flex justify-center pt-3 pb-2"><div className="w-10 h-1 bg-gray-300 dark:bg-gray-600 rounded-full" /></div>

                <div className="px-6 pb-8">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-black text-gray-900 dark:text-white">Share</h3>
                        <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                    </div>

                    {/* Copy Link */}
                    <button onClick={handleCopy} className="w-full flex items-center gap-3 p-4 bg-gray-50 dark:bg-[#262626] rounded-2xl mb-4 hover:bg-gray-100 dark:hover:bg-[#303030] transition-colors">
                        <div className="w-10 h-10 bg-gray-200 dark:bg-[#363636] rounded-full flex items-center justify-center">
                            {copied ? <Check className="w-5 h-5 text-green-500" /> : <LinkIcon className="w-5 h-5 text-gray-500" />}
                        </div>
                        <div className="flex-1 text-left">
                            <p className="text-sm font-bold text-gray-900 dark:text-white">{copied ? 'Copied!' : 'Copy Link'}</p>
                            <p className="text-xs text-gray-400 truncate">{shareUrl}</p>
                        </div>
                    </button>

                    {/* Contacts */}
                    {contacts.length > 0 && (
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Send to</p>
                            <div className="space-y-2 max-h-40 overflow-y-auto">
                                {contacts.map(c => (
                                    <div key={c.user_id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-[#262626]">
                                        <div className="w-9 h-9 rounded-full bg-gray-100 dark:bg-[#262626] overflow-hidden">
                                            {c.avatar_url ? <img src={c.avatar_url} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center text-sm font-black text-gray-300">{c.full_name?.charAt(0)}</div>}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{c.full_name}</p>
                                            {c.username && <p className="text-xs text-gray-400">@{c.username}</p>}
                                        </div>
                                        <button onClick={() => handleSendToChat(c.user_id)} disabled={sentTo.has(c.user_id)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${sentTo.has(c.user_id) ? 'bg-green-50 text-green-600' : 'bg-[#E8623A] text-white hover:bg-[#D4451A]'}`}>
                                            {sentTo.has(c.user_id) ? <Check className="w-3 h-3" /> : <Send className="w-3 h-3" />}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
