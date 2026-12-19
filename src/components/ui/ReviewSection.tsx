'use client'

import { useCallback, useMemo, useState, useEffect } from 'react'
import { Star, MessageSquareQuote } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'

interface Review {
    id: string;
    rating: number;
    review_text: string | null;
    created_at: string;
    student_id: string;
    profiles?: { full_name: string | null };
}

interface ReviewSectionProps {
    entityId: string;
    entityType: 'library' | 'shop';
    currentUserId?: string;
    ownerId?: string;
}

export default function ReviewSection({ entityId, entityType, currentUserId, ownerId }: ReviewSectionProps) {
    const supabase = useMemo(() => createClient(), [])
    const router = useRouter()
    const [reviews, setReviews] = useState<Review[]>([])
    const [loading, setLoading] = useState(true)
    const [rating, setRating] = useState(0)
    const [hoverRating, setHoverRating] = useState(0)
    const [reviewText, setReviewText] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const tableName = entityType === 'library' ? 'library_ratings' : 'shop_ratings'
    const fkColumn = entityType === 'library' ? 'library_id' : 'shop_id'

    const fetchReviews = useCallback(async () => {
        const { data } = await supabase
            .from(tableName as any)
            .select('id, rating, review_text, created_at, student_id, profiles(full_name)')
            .eq(fkColumn, entityId)
            .order('created_at', { ascending: false })

        if (data) setReviews(data)
        setLoading(false)
    }, [supabase, tableName, fkColumn, entityId])

    useEffect(() => {
        fetchReviews()
    }, [fetchReviews])

    const hasReviewed = reviews.some(r => r.student_id === currentUserId)
    const canReview = currentUserId && currentUserId !== ownerId && !hasReviewed

    async function submitReview(e: React.FormEvent) {
        e.preventDefault()
        if (!currentUserId || rating === 0) return

        setIsSubmitting(true)
        const payload = {
            [fkColumn]: entityId,
            student_id: currentUserId,
            rating,
            review_text: reviewText.trim() || null
        }

        const { error } = await supabase.from(tableName as any).insert(payload)
        
        if (!error) {
            setRating(0)
            setReviewText('')
            fetchReviews() // Refresh
            router.refresh()
        } else {
            console.error(error)
            alert('Failed to submit review.')
        }
        setIsSubmitting(false)
    }

    const averageRating = reviews.length > 0 
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : '0.0'

    return (
        <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 sm:p-8 shadow-[var(--shadow-bento)] border border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] flex items-center gap-2">
                        <MessageSquareQuote className="w-6 h-6 text-[#FF9F0A]" />
                        Student Reviews
                    </h2>
                    <p className="text-[var(--text-secondary)] text-sm font-medium mt-1 tabular-nums">
                        {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'} for this {entityType}
                    </p>
                </div>
                <div className="flex items-center gap-2 bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 px-4 py-2 rounded-2xl">
                    <Star className="w-7 h-7 fill-[#FF9F0A] text-[#FF9F0A]" />
                    <span className="text-3xl font-semibold text-[#FF9F0A] tabular-nums">{averageRating}</span>
                </div>
            </div>

            {canReview && (
                <form onSubmit={submitReview} className="mb-10 p-6 bg-[var(--bg-canvas)] rounded-xl border border-[var(--border-subtle)]">
                    <h3 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-4">Leave your rating</h3>
                    <div className="flex gap-2 mb-4">
                        {[1, 2, 3, 4, 5].map(star => (
                            <button
                                key={star}
                                type="button"
                                onMouseEnter={() => setHoverRating(star)}
                                onMouseLeave={() => setHoverRating(0)}
                                onClick={() => setRating(star)}
                                className="transition-transform hover:scale-110 active:scale-95"
                            >
                                <Star className={`w-8 h-8 ${star <= (hoverRating || rating) ? 'fill-[#FF9F0A] text-[#FF9F0A]' : 'fill-[var(--border-subtle)] text-[var(--border-strong)]'}`} />
                            </button>
                        ))}
                    </div>
                    <textarea 
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="Tell other students about your experience here..."
                        className="w-full p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#FF9F0A] resize-none mb-4 text-sm"
                        rows={3}
                    />
                    <button 
                        type="submit" 
                        disabled={rating === 0 || isSubmitting}
                        className="bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-medium text-sm px-6 py-2.5 rounded-full shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] disabled:opacity-50 transition-all"
                    >
                        {isSubmitting ? 'Posting...' : 'Post Review'}
                    </button>
                </form>
            )}

            {!currentUserId && (
                <div className="mb-10 p-4 bg-[var(--bg-canvas)] rounded-xl border border-dashed border-[var(--border-strong)] text-center">
                    <p className="text-[var(--text-secondary)] text-sm font-medium">Please <a href="/login" className="text-[#FF9F0A] hover:underline font-semibold">log in</a> to leave a review.</p>
                </div>
            )}

            {currentUserId === ownerId && (
                <div className="mb-10 p-4 bg-[var(--bg-canvas)] rounded-xl border border-dashed border-[var(--border-strong)] text-center">
                    <p className="text-[var(--text-secondary)] text-sm font-medium">As the owner, you cannot review your own {entityType}.</p>
                </div>
            )}

            <div className="space-y-4">
                {loading ? (
                    <div className="animate-pulse space-y-4">
                        <div className="h-24 bg-[var(--border-subtle)] rounded-xl"></div>
                        <div className="h-24 bg-[var(--border-subtle)] rounded-xl"></div>
                    </div>
                ) : reviews.length === 0 ? (
                    <div className="text-center py-8">
                        <Star className="w-12 h-12 text-[var(--border-strong)] mx-auto mb-3" />
                        <p className="text-[var(--text-secondary)] font-medium text-sm">No reviews yet. Be the first to share your experience!</p>
                    </div>
                ) : (
                    reviews.map(review => (
                        <div key={review.id} className="p-5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl">
                            <div className="flex items-center justify-between mb-2.5">
                                <span className="font-semibold tracking-[-0.01em] text-[var(--text-primary)]">{review.profiles?.full_name || 'Anonymous Student'}</span>
                                <span className="text-xs text-[var(--text-secondary)] font-medium tabular-nums">
                                    {new Date(review.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </span>
                            </div>
                            <div className="flex gap-1 mb-3">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <Star key={star} className={`w-4 h-4 ${star <= review.rating ? 'fill-[#FF9F0A] text-[#FF9F0A]' : 'fill-[var(--border-subtle)] text-[var(--border-strong)]'}`} />
                                ))}
                            </div>
                            {review.review_text && (
                                <p className="text-[var(--text-secondary)] leading-relaxed text-sm">{review.review_text}</p>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
