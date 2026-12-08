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
            className={`h-8 w-8 inline-flex items-center justify-center rounded-lg transition-all ${
                isFeatured 
                    ? 'bg-[#FF9F0A]/15 text-[#FF9F0A] hover:bg-[#FF9F0A]/25 ring-1 ring-[#FF9F0A]/40' 
                    : 'text-[var(--text-secondary)] hover:text-[#FF9F0A] hover:bg-[#FF9F0A]/10'
            } ${loading ? 'opacity-50 animate-pulse' : ''}`}
        >
            <Flame className="w-4 h-4" />
        </button>
    )
}
