'use client'

import { useState, useEffect, useTransition } from 'react'
import { connectUser, disconnectUser, getConnectionState, ConnectionState } from '@/app/network/connection-actions'
import { UserPlus, UserCheck, UserMinus, Loader2 } from 'lucide-react'

interface ConnectButtonProps {
    targetUserId: string
    currentUserId?: string
    initialState?: ConnectionState
    size?: 'sm' | 'md'
    className?: string
}

export default function ConnectButton({ targetUserId, currentUserId, initialState, size = 'md', className = '' }: ConnectButtonProps) {
    const [state, setState] = useState<ConnectionState>(initialState || 'none')
    const [isPending, startTransition] = useTransition()
    const [showDropdown, setShowDropdown] = useState(false)

    useEffect(() => {
        if (initialState) { setState(initialState); return }
        if (!currentUserId || currentUserId === targetUserId) return
        getConnectionState(targetUserId).then(setState)
    }, [targetUserId, currentUserId, initialState])

    if (!currentUserId || currentUserId === targetUserId) return null

    const handleConnect = () => {
        startTransition(async () => {
            await connectUser(targetUserId)
            setState(prev => prev === 'follower' ? 'mutual' : 'following')
        })
    }

    const handleDisconnect = () => {
        setShowDropdown(false)
        startTransition(async () => {
            await disconnectUser(targetUserId)
            setState(prev => prev === 'mutual' ? 'follower' : 'none')
        })
    }

    const isSmall = size === 'sm'
    const base = isSmall ? 'px-3 py-1.5 text-xs' : 'px-5 py-2.5 text-sm'

    if (isPending) return (
        <button disabled className={`${base} rounded-xl font-bold flex items-center gap-1.5 bg-gray-100 text-gray-400 ${className}`}>
            <Loader2 className={`${isSmall ? 'w-3 h-3' : 'w-4 h-4'} animate-spin`} />
        </button>
    )

    if (state === 'none') return (
        <button onClick={handleConnect} className={`${base} rounded-xl font-bold flex items-center gap-1.5 bg-[#E83A30] hover:bg-[#d03326] text-white transition-all shadow-sm ${className}`}>
            <UserPlus className={isSmall ? 'w-3 h-3' : 'w-4 h-4'} /> Connect
        </button>
    )

    if (state === 'follower') return (
        <button onClick={handleConnect} className={`${base} rounded-xl font-bold flex items-center gap-1.5 bg-[#E83A30] hover:bg-[#d03326] text-white transition-all shadow-sm ${className}`}>
            <UserPlus className={isSmall ? 'w-3 h-3' : 'w-4 h-4'} /> Connect Back
        </button>
    )

    if (state === 'following') return (
        <div className="relative">
            <button onClick={() => setShowDropdown(!showDropdown)} className={`${base} rounded-xl font-bold flex items-center gap-1.5 bg-gray-100 dark:bg-[#262626] text-gray-600 dark:text-gray-300 hover:bg-gray-200 transition-all ${className}`}>
                <UserCheck className={isSmall ? 'w-3 h-3' : 'w-4 h-4'} /> Following
            </button>
            {showDropdown && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                    <div className="absolute top-full mt-1 right-0 z-50 bg-white dark:bg-[#262626] border border-gray-200 dark:border-[#363636] rounded-xl shadow-xl overflow-hidden min-w-[140px]">
                        <button onClick={handleDisconnect} className="w-full px-4 py-2.5 text-left text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2">
                            <UserMinus className="w-4 h-4" /> Unfollow
                        </button>
                    </div>
                </>
            )}
        </div>
    )

    // mutual
    return (
        <div className="relative">
            <button onClick={() => setShowDropdown(!showDropdown)} className={`${base} rounded-xl font-bold flex items-center gap-1.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 hover:bg-green-100 transition-all border border-green-200 dark:border-green-800 ${className}`}>
                <UserCheck className={isSmall ? 'w-3 h-3' : 'w-4 h-4'} /> Connected
            </button>
            {showDropdown && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                    <div className="absolute top-full mt-1 right-0 z-50 bg-white dark:bg-[#262626] border border-gray-200 dark:border-[#363636] rounded-xl shadow-xl overflow-hidden min-w-[140px]">
                        <button onClick={handleDisconnect} className="w-full px-4 py-2.5 text-left text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2">
                            <UserMinus className="w-4 h-4" /> Remove
                        </button>
                    </div>
                </>
            )}
        </div>
    )
}
