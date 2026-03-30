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
        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-black text-gray-900 flex items-center gap-2">
                        <MessageSquareQuote className="w-6 h-6 text-[#F0994E]" />
                        Student Reviews
                    </h2>
                    <p className="text-gray-500 font-medium mt-1">
                        {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'} for this {entityType}
                    </p>
                </div>
                <div className="flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-2xl">
                    <Star className="w-8 h-8 fill-yellow-400 text-yellow-400" />
                    <span className="text-3xl font-black text-yellow-600">{averageRating}</span>
                </div>
            </div>

            {canReview && (
                <form onSubmit={submitReview} className="mb-10 p-6 bg-gray-50 rounded-2xl border border-gray-200">
                    <h3 className="font-bold text-gray-900 mb-4">Leave your rating</h3>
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
                                <Star className={`w-8 h-8 ${star <= (hoverRating || rating) ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 text-gray-300'}`} />
                            </button>
                        ))}
                    </div>
                    <textarea 
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="Tell other students about your experience here..."
                        className="w-full p-4 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#F0994E] focus:outline-none resize-none mb-4"
                        rows={3}
                    />
                    <button 
                        type="submit" 
                        disabled={rating === 0 || isSubmitting}
                        className="bg-gray-900 text-white font-bold px-6 py-3 rounded-xl hover:bg-gray-800 disabled:opacity-50 transition-colors"
                    >
                        {isSubmitting ? 'Posting...' : 'Post Review'}
                    </button>
                </form>
            )}

            {!currentUserId && (
                <div className="mb-10 p-4 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-center">
                    <p className="text-gray-500 font-medium">Please <a href="/login" className="text-[#F0994E] hover:underline font-bold">log in</a> to leave a review.</p>
                </div>
            )}

            {currentUserId === ownerId && (
                <div className="mb-10 p-4 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-center">
                    <p className="text-gray-500 font-medium">As the owner, you cannot review your own {entityType}.</p>
                </div>
            )}

            <div className="space-y-6">
                {loading ? (
                    <div className="animate-pulse space-y-4">
                        <div className="h-24 bg-gray-100 rounded-2xl"></div>
                        <div className="h-24 bg-gray-100 rounded-2xl"></div>
                    </div>
                ) : reviews.length === 0 ? (
                    <div className="text-center py-8">
                        <Star className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                        <p className="text-gray-500 font-medium">No reviews yet. Be the first to share your experience!</p>
                    </div>
                ) : (
                    reviews.map(review => (
                        <div key={review.id} className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
                            <div className="flex items-center justify-between mb-3">
                                <span className="font-bold text-gray-900">{review.profiles?.full_name || 'Anonymous Student'}</span>
                                <span className="text-xs text-gray-400 font-medium">
                                    {new Date(review.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </span>
                            </div>
                            <div className="flex gap-1 mb-3">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <Star key={star} className={`w-4 h-4 ${star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-100 text-gray-200'}`} />
                                ))}
                            </div>
                            {review.review_text && (
                                <p className="text-gray-600 leading-relaxed text-sm">{review.review_text}</p>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
