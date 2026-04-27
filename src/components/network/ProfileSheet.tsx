'use client'

import { useState, useEffect } from 'react'
import { X, MessageCircle, ExternalLink } from 'lucide-react'
import ConnectButton from './ConnectButton'
import Link from 'next/link'
import { ConnectionState } from '@/app/network/connection-actions'

interface ProfileSheetProps {
    isOpen: boolean
    onClose: () => void
    profile: {
        user_id: string
        full_name: string
        username?: string
        avatar_url?: string
        role_category?: string
        bio?: string
    } | null
    currentUserId?: string
}

export default function ProfileSheet({ isOpen, onClose, profile, currentUserId }: ProfileSheetProps) {
    const [visible, setVisible] = useState(false)

    useEffect(() => {
        if (isOpen) {
            requestAnimationFrame(() => setVisible(true))
            document.body.style.overflow = 'hidden'
        } else {
            setVisible(false)
            document.body.style.overflow = ''
        }
        return () => { document.body.style.overflow = '' }
    }, [isOpen])

    if (!isOpen || !profile) return null

    const handleClose = () => {
        setVisible(false)
        setTimeout(onClose, 300)
    }

    return (
        <div className="fixed inset-0 z-[100]">
            <div className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`} onClick={handleClose} />
            <div className={`absolute bottom-0 left-0 right-0 bg-white dark:bg-[#1A1A1A] rounded-t-3xl transition-transform duration-300 ease-out max-h-[70vh] ${visible ? 'translate-y-0' : 'translate-y-full'}`}>
                {/* Drag handle */}
                <div className="flex justify-center pt-3 pb-2">
                    <div className="w-10 h-1 bg-gray-300 dark:bg-gray-600 rounded-full" />
                </div>

                <div className="px-6 pb-8">
                    {/* Close */}
                    <button onClick={handleClose} className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600">
                        <X className="w-5 h-5" />
                    </button>

                    {/* Profile info */}
                    <div className="flex items-start gap-4 mb-4">
                        <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-[#262626] overflow-hidden flex-shrink-0">
                            {profile.avatar_url ? (
                                <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-2xl font-black text-gray-300 dark:text-gray-600">
                                    {profile.full_name?.charAt(0)?.toUpperCase()}
                                </div>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-black text-gray-900 dark:text-white truncate">{profile.full_name}</h3>
                            {profile.username && <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">@{profile.username}</p>}
                            {profile.role_category && (
                                <span className="inline-block mt-1 px-2.5 py-0.5 bg-orange-50 dark:bg-orange-900/20 text-[#E8623A] text-xs font-bold rounded-lg">
                                    {profile.role_category}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Bio */}
                    {profile.bio && (
                        <p className="text-sm text-gray-600 dark:text-gray-300 font-medium mb-6 line-clamp-3">{profile.bio}</p>
                    )}

                    {/* Action buttons */}
                    <div className="flex gap-3 mb-4">
                        {currentUserId && currentUserId !== profile.user_id && (
                            <>
                                <ConnectButton targetUserId={profile.user_id} currentUserId={currentUserId} size="md" className="flex-1 justify-center" />
                                <Link href={`/network/messages/${profile.user_id}`} className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm bg-gray-100 dark:bg-[#262626] text-gray-700 dark:text-gray-300 hover:bg-gray-200 transition-all">
                                    <MessageCircle className="w-4 h-4" /> Message
                                </Link>
                            </>
                        )}
                    </div>

                    {/* View full profile */}
                    <Link href={`/network/profile/${profile.user_id}`} onClick={handleClose} className="flex items-center justify-center gap-2 w-full py-3 text-sm font-bold text-[#E8623A] hover:bg-orange-50 rounded-xl transition-colors">
                        View Full Profile <ExternalLink className="w-4 h-4" />
                    </Link>
                </div>
            </div>
        </div>
    )
}
