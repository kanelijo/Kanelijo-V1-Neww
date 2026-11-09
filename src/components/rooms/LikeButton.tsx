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
            onClick={handleToggle}
            disabled={isLoading}
            className={`p-2 rounded-full shadow-sm backdrop-blur transition-all duration-300 z-10
                ${isSaved ? 'bg-red-50 text-red-500 hover:bg-red-100' : 'bg-white/90 text-gray-500 hover:text-red-500 hover:bg-white'}
                ${className || 'absolute top-4 right-4'}`}
            aria-label={isSaved ? "Unsave Room" : "Save Room"}
        >
            <i className={`text-base transition-transform ${isSaved ? 'fa-solid fa-heart text-red-500 scale-110' : 'fa-regular fa-heart scale-100 hover:scale-110'}`} />
        </button>
    )
}
