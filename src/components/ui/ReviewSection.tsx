'use client'

import { useState, useEffect } from 'react'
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
    const supabase = createClient()
    const router = useRouter()
    const [reviews, setReviews] = useState<Review[]>([])
    const [loading, setLoading] = useState(true)
    const [rating, setRating] = useState(0)
    const [hoverRating, setHoverRating] = useState(0)
    const [reviewText, setReviewText] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const tableName = entityType === 'library' ? 'library_ratings' : 'shop_ratings'
    const fkColumn = entityType === 'library' ? 'library_id' : 'shop_id'

    useEffect(() => {
        fetchReviews()
    }, [entityId])

    async function fetchReviews() {
        const { data } = await supabase
            .from(tableName as any)
            .select('id, rating, review_text, created_at, student_id, profiles(full_name)')
            .eq(fkColumn, entityId)
            .order('created_at', { ascending: false })

        if (data) setReviews(data)
        setLoading(false)
    }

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
        <div className="bg-[var(--bg-surface)] rounded-2xl p-6 sm:p-7 shadow-[var(--shadow-bento)] border border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                    <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] flex items-center gap-2">
                        <MessageSquareQuote className="w-5 h-5 text-[#B24B2B] dark:text-[#E07A5B]" />
                        Student reviews
                    </h2>
                    <p className="text-[var(--text-secondary)] text-sm mt-1 tabular-nums">
                        {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                    </p>
                </div>
                <div className="flex items-center gap-2 bg-[#FBF6EA] dark:bg-[#221F18] border border-[#DFC68E]/60 dark:border-[#9A6B16]/40 px-3.5 py-2 rounded-xl">
                    <Star className="w-5 h-5 fill-[#D9822B] text-[#D9822B]" />
                    <span className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">{averageRating}</span>
                </div>
            </div>

            {canReview && (
                <form onSubmit={submitReview} className="mb-8 p-5 bg-[var(--bg-canvas)] rounded-xl border border-[var(--border-subtle)]">
                    <h3 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-3 text-sm">Leave a rating</h3>
                    <div className="flex gap-1.5 mb-4">
                        {[1, 2, 3, 4, 5].map(star => (
                            <button
                                key={star}
                                type="button"
                                onMouseEnter={() => setHoverRating(star)}
                                onMouseLeave={() => setHoverRating(0)}
                                onClick={() => setRating(star)}
                                className="transition-transform hover:scale-110 active:scale-95"
                            >
                                <Star className={`w-7 h-7 ${star <= (hoverRating || rating) ? 'fill-[#D9822B] text-[#D9822B]' : 'fill-[var(--border-subtle)] text-[var(--border-strong)]'}`} />
                            </button>
                        ))}
                    </div>
                    <textarea 
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="Share a quick note about your experience..."
                        className="w-full p-3.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#B24B2B] resize-none mb-4 text-sm"
                        rows={3}
                    />
                    <button 
                        type="submit" 
                        disabled={rating === 0 || isSubmitting}
                        className="bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white font-medium text-sm px-6 py-2.5 rounded-full disabled:opacity-50 transition-colors"
                    >
                        {isSubmitting ? 'Posting...' : 'Post review'}
                    </button>
                </form>
            )}

            {!currentUserId && (
                <div className="mb-8 p-4 bg-[var(--bg-canvas)] rounded-xl border border-[var(--border-subtle)] text-center">
                    <p className="text-[var(--text-secondary)] text-sm">
                        <a href="/login" className="text-[#B24B2B] dark:text-[#E07A5B] hover:underline font-semibold">Log in</a> to leave a review.
                    </p>
                </div>
            )}

            {currentUserId === ownerId && (
                <div className="mb-8 p-4 bg-[var(--bg-canvas)] rounded-xl border border-[var(--border-subtle)] text-center">
                    <p className="text-[var(--text-secondary)] text-sm">Owners cannot review their own {entityType}.</p>
                </div>
            )}

            <div className="space-y-3">
                {loading ? (
                    <div className="animate-pulse space-y-3">
                        <div className="h-20 bg-[var(--border-subtle)] rounded-xl"></div>
                        <div className="h-20 bg-[var(--border-subtle)] rounded-xl"></div>
                    </div>
                ) : reviews.length === 0 ? (
                    <div className="text-center py-6">
                        <Star className="w-8 h-8 text-[var(--border-strong)] mx-auto mb-2" />
                        <p className="text-[var(--text-secondary)] text-sm">No reviews yet.</p>
                    </div>
                ) : (
                    reviews.map(review => (
                        <div key={review.id} className="p-4 sm:p-5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl">
                            <div className="flex items-center justify-between mb-2">
                                <span className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] text-sm">{review.profiles?.full_name || 'Student'}</span>
                                <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                                    {new Date(review.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </span>
                            </div>
                            <div className="flex gap-1 mb-2">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <Star key={star} className={`w-3.5 h-3.5 ${star <= review.rating ? 'fill-[#D9822B] text-[#D9822B]' : 'fill-[var(--border-subtle)] text-[var(--border-strong)]'}`} />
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
