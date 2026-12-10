'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Eye, Clock } from 'lucide-react'
import { BlogPost } from '@/lib/blogs'
import BlogTimeAgo from '@/components/blog/BlogTimeAgo'

interface Props {
    posts: BlogPost[]
}

export default function BlogSlideshow({ posts }: Props) {
    const trendingPosts = [...posts]
        .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
        .slice(0, 5)

    const [currentIndex, setCurrentIndex] = useState(0)
    const [isHovered, setIsHovered] = useState(false)
    const touchStartX = useRef<number | null>(null)

    useEffect(() => {
        if (trendingPosts.length <= 1 || isHovered) return

        const timer = setInterval(() => {
            setCurrentIndex(prev => (prev + 1) % trendingPosts.length)
        }, 5000)

        return () => clearInterval(timer)
    }, [trendingPosts.length, isHovered])

    if (trendingPosts.length === 0) return null

    const currentPost = trendingPosts[currentIndex]

    const handlePrev = () => {
        setCurrentIndex(prev => (prev === 0 ? trendingPosts.length - 1 : prev - 1))
    }

    const handleNext = () => {
        setCurrentIndex(prev => (prev + 1) % trendingPosts.length)
    }

    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartX.current = e.touches[0].clientX
    }

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchStartX.current === null) return
        const touchEndX = e.changedTouches[0].clientX
        const diff = touchStartX.current - touchEndX

        if (diff > 50) {
            handleNext()
        } else if (diff < -50) {
            handlePrev()
        }
        touchStartX.current = null
    }

    return (
        <section
            className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] overflow-hidden"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            {/* Top Bar */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FBF6EA] dark:bg-[#272115] text-[#9A6B16] dark:text-[#DEC07D] text-[11px] font-semibold">
                        Most Read
                    </span>
                    <span className="hidden sm:inline text-[var(--text-secondary)] text-xs tabular-nums">
                        {currentIndex + 1} / {trendingPosts.length}
                    </span>
                </div>

                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={handlePrev}
                        className="w-7 h-7 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] flex items-center justify-center transition-colors"
                        title="Previous story"
                        aria-label="Previous story"
                    >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        onClick={handleNext}
                        className="w-7 h-7 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] flex items-center justify-center transition-colors"
                        title="Next story"
                        aria-label="Next story"
                    >
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>
            </div>

            {/* Slide Content */}
            <div className="p-4 sm:p-6">
                <div className="mb-3 space-y-1">
                    <span className="text-[11px] font-semibold text-[#B24B2B] dark:text-[#E07A5B]">
                        {currentPost.category || 'Guides'}
                    </span>

                    <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] leading-snug hover:text-[#B24B2B] dark:hover:text-[#E07A5B] transition-colors">
                        <Link href={`/blog/${currentPost.slug}`}>
                            {currentPost.title}
                        </Link>
                    </h2>
                </div>

                <Link
                    href={`/blog/${currentPost.slug}`}
                    className="block relative aspect-[16/9] sm:aspect-[21/9] overflow-hidden rounded-xl bg-[var(--bg-canvas)] mb-3 border border-[var(--border-subtle)] group"
                >
                    <img
                        src={currentPost.coverImage}
                        alt={currentPost.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                </Link>

                <p className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed line-clamp-2 mb-3">
                    {currentPost.excerpt}
                </p>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center flex-wrap gap-2 text-[var(--text-secondary)] text-[11px] tabular-nums">
                        <span className="font-medium text-[var(--text-primary)]">
                            {currentPost.authorName || 'Kanelijo Editorial'}
                        </span>
                        <span>•</span>
                        <BlogTimeAgo dateString={currentPost.publishedAt} />
                        <span>•</span>
                        <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {currentPost.readTime || '2 min read'}
                        </span>
                        {currentPost.viewsCount > 0 && (
                            <>
                                <span>•</span>
                                <span className="flex items-center gap-1 text-[var(--text-primary)] font-medium">
                                    <Eye className="w-3 h-3 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                                    {currentPost.viewsCount.toLocaleString()} reads
                                </span>
                            </>
                        )}
                    </div>

                    <div className="flex items-center gap-1.5">
                        {trendingPosts.map((_, dotIdx) => (
                            <button
                                key={dotIdx}
                                type="button"
                                onClick={() => setCurrentIndex(dotIdx)}
                                className={`h-1.5 rounded-full transition-all ${
                                    dotIdx === currentIndex
                                        ? 'w-5 bg-[#1A1A1A] dark:bg-[#F3F2EE]'
                                        : 'w-1.5 bg-[var(--border-strong)] hover:bg-[var(--text-secondary)]'
                                }`}
                                aria-label={`Go to slide ${dotIdx + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}
