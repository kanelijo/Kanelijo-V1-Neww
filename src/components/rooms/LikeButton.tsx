'use client'

import { useState } from 'react'
// Icons replaced with Font Awesome
import { toggleSaveRoom } from '@/app/actions/saveRoom'
import { useRouter } from 'next/navigation'

interface LikeButtonProps {
    roomId: string
    initialIsSaved: boolean
    className?: string
}

export default function LikeButton({ roomId, initialIsSaved, className }: LikeButtonProps) {
    const [isSaved, setIsSaved] = useState(initialIsSaved)
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter()

    const handleToggle = async (e: React.MouseEvent) => {
        // Prevent clicking the block link from routing us to the room details
        e.preventDefault()
        e.stopPropagation()

        setIsLoading(true)

        // Optimistic UI update
        setIsSaved(!isSaved)

        const result = await toggleSaveRoom(roomId)

        if (result?.error) {
            // Revert on error
            setIsSaved(isSaved)
            if (result.error.includes('logged in')) {
                router.push('/login?message=Log in to save rooms')
            } else {
                console.error(result.error)
            }
        }

        setIsLoading(false)
    }

    return (
        <button
            type="button"
            onClick={handleToggle}
            disabled={isLoading}
            className={`w-9 h-9 inline-flex items-center justify-center rounded-full shadow-sm backdrop-blur-xl transition-all duration-300 z-10 border
                ${isSaved
                    ? 'bg-[#FF375F]/15 text-[#FF375F] border-[#FF375F]/40 hover:bg-[#FF375F]/25'
                    : 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border-[var(--border-glass)] hover:text-[#FF375F] hover:bg-[var(--bg-surface)]'}
                ${className || 'absolute top-4 right-4'}`}
            aria-label={isSaved ? "Unsave Room" : "Save Room"}
        >
            <i className={`text-sm transition-transform ${isSaved ? 'fa-solid fa-heart text-[#FF375F] scale-110' : 'fa-regular fa-heart scale-100 hover:scale-110'}`} />
        </button>
    )
}
