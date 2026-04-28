'use client'

import { useState, useEffect } from 'react'
import { connectUser, disconnectUser, getConnectionState, ConnectionState } from '@/app/network/connection-actions'
import { UserPlus, UserCheck, UserMinus } from 'lucide-react'

interface ConnectButtonProps {
    targetUserId: string
    currentUserId?: string
    initialState?: ConnectionState
    size?: 'sm' | 'md'
    className?: string
}

export default function ConnectButton({ targetUserId, currentUserId, initialState, size = 'md', className = '' }: ConnectButtonProps) {
    const [state, setState] = useState<ConnectionState>(initialState || 'none')
    const [showDropdown, setShowDropdown] = useState(false)

    useEffect(() => {
        if (initialState) { setState(initialState); return }
        if (!currentUserId || currentUserId === targetUserId) return
        getConnectionState(targetUserId).then(setState)
    }, [targetUserId, currentUserId, initialState])

    if (!currentUserId || currentUserId === targetUserId) return null

    // Optimistic connect — instant UI, fire-and-forget
    const handleConnect = () => {
        const prevState = state
        const newState = state === 'follower' ? 'mutual' : 'following'
        setState(newState as ConnectionState)
        connectUser(targetUserId).catch(() => setState(prevState))
    }

    // Optimistic disconnect
    const handleDisconnect = () => {
        setShowDropdown(false)
        const prevState = state
        const newState = state === 'mutual' ? 'follower' : 'none'
        setState(newState as ConnectionState)
        disconnectUser(targetUserId).catch(() => setState(prevState))
    }

    const isSmall = size === 'sm'

    // Instagram-style Follow button
    if (state === 'none') return (
        <button onClick={handleConnect} className={`${isSmall ? 'px-4 py-1.5 text-xs' : 'px-6 py-2 text-sm'} rounded-lg font-bold bg-[#0095F6] hover:bg-[#1877F2] text-white transition-all ${className}`}>
            Follow
        </button>
    )

    if (state === 'follower') return (
        <button onClick={handleConnect} className={`${isSmall ? 'px-4 py-1.5 text-xs' : 'px-6 py-2 text-sm'} rounded-lg font-bold bg-[#0095F6] hover:bg-[#1877F2] text-white transition-all ${className}`}>
            Follow Back
        </button>
    )

    if (state === 'following') return (
        <div className="relative">
            <button onClick={() => setShowDropdown(!showDropdown)} className={`${isSmall ? 'px-4 py-1.5 text-xs' : 'px-6 py-2 text-sm'} rounded-lg font-bold bg-gray-100 dark:bg-[#363636] text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-[#404040] transition-all ${className}`}>
                Following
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

    // Mutual
    return (
        <div className="relative">
            <button onClick={() => setShowDropdown(!showDropdown)} className={`${isSmall ? 'px-4 py-1.5 text-xs' : 'px-6 py-2 text-sm'} rounded-lg font-bold bg-gray-100 dark:bg-[#363636] text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-[#404040] transition-all flex items-center gap-1.5 ${className}`}>
                <UserCheck className={isSmall ? 'w-3 h-3' : 'w-4 h-4'} /> Friends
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
