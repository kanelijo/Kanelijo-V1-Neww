'use client'

import { useState, useEffect } from 'react'
import { Star } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

interface StarRatingProps {
    roomId: string
    userId?: string
    initialRating?: number | null
    readOnly?: boolean
    size?: 'sm' | 'md' | 'lg'
    showLabel?: boolean
    onRate?: () => void
}

export default function StarRating({ 
    roomId, 
    userId, 
    initialRating = null, 
    readOnly = false,
    size = 'md',
    showLabel = true,
    onRate
}: StarRatingProps) {
    const [rating, setRating] = useState<number | null>(initialRating)
    const [hoverRating, setHoverRating] = useState<number | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const supabase = createClient()

    const sizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-6 h-6',
        lg: 'w-8 h-8'
    }

    const starSize = sizeClasses[size]

    const handleRate = async (newRating: number) => {
        if (readOnly || !userId || isSubmitting) return

        setIsSubmitting(true)
        try {
            // Upsert the rating
            const { error } = await supabase
                .from('room_ratings')
                .upsert({
                    room_id: roomId,
                    user_id: userId,
                    rating: newRating
                }, { onConflict: 'room_id,user_id' })

            if (error) throw error

            setRating(newRating)
            if (onRate) onRate()
        } catch (error) {
            console.error('Error submitting rating:', error)
            alert('Failed to submit rating.')
        } finally {
            setIsSubmitting(false)
        }
    }

    const interactive = !readOnly && userId

    return (
        <div className="flex flex-col items-start gap-1">
            <div className={`flex gap-1 ${interactive ? 'cursor-pointer' : ''}`}>
                {[1, 2, 3, 4, 5].map((starValue) => {
                    const isFilled = (hoverRating !== null ? starValue <= hoverRating : rating !== null ? starValue <= rating : false)
                    
                    return (
                        <button
                            key={starValue}
                            type="button"
                            disabled={!interactive || isSubmitting}
                            className={`transition-all ${interactive && !isSubmitting ? 'hover:scale-110 active:scale-95' : 'cursor-default'}`}
                            onMouseEnter={() => interactive && !isSubmitting && setHoverRating(starValue)}
                            onMouseLeave={() => interactive && !isSubmitting && setHoverRating(null)}
                            onClick={() => handleRate(starValue)}
                        >
                            <Star 
                                className={`${starSize} transition-colors ${
                                    isFilled 
                                        ? 'fill-amber-400 text-amber-400' 
                                        : 'fill-gray-100 text-gray-300'
                                }`} 
                            />
                        </button>
                    )
                })}
            </div>
            {showLabel && (
                <span className="text-xs font-medium text-gray-500 mt-1">
                    {rating ? (
                        readOnly ? `${rating.toFixed(1)} out of 5` : 'Your rating'
                    ) : (
                        interactive ? 'Click to rate' : 'No ratings yet'
                    )}
                </span>
            )}
        </div>
    )
}
