'use client'

import { useState } from 'react'
import { Flame } from 'lucide-react'
import { toggleFeaturedRoom } from '@/app/admin/actions'

export default function ToggleFeaturedButton({ roomId, initialFeatured }: { roomId: string, initialFeatured: boolean }) {
    const [isFeatured, setIsFeatured] = useState(initialFeatured)
    const [loading, setLoading] = useState(false)

    const handleToggle = async () => {
        setLoading(true)
        try {
            await toggleFeaturedRoom(roomId, !isFeatured)
            setIsFeatured(!isFeatured)
        } catch (err) {
            console.error('Toggle failed:', err)
        }
        setLoading(false)
    }

    return (
        <button
            onClick={handleToggle}
            disabled={loading}
            title={isFeatured ? 'Remove from Kanelijo Picks' : 'Add to Kanelijo Picks'}
            className={`p-1.5 rounded-lg transition-all ${
                isFeatured 
                    ? 'bg-orange-100 text-orange-600 hover:bg-orange-200 ring-2 ring-orange-300' 
                    : 'text-gray-300 hover:text-orange-500 hover:bg-orange-50'
            } ${loading ? 'opacity-50 animate-pulse' : ''}`}
        >
            <Flame className="w-4 h-4" />
        </button>
    )
}
