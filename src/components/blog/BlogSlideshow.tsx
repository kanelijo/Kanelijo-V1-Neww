'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Eye, Clock, Flame } from 'lucide-react'
import { BlogPost, isRecentPost } from '@/lib/blogs'
import BlogTimeAgo from '@/components/blog/BlogTimeAgo'

interface Props {
    posts: BlogPost[]
}

export default function BlogSlideshow({ posts }: Props) {
    // Sort posts by most read / most visited first
    const trendingPosts = [...posts]
        .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
        .slice(0, 5)

    const [currentIndex, setCurrentIndex] = useState(0)
    const [isHovered, setIsHovered] = useState(false)
    const touchStartX = useRef<number | null>(null)

    // Auto-advance slideshow every 5 seconds unless hovered
    useEffect(() => {
        if (trendingPosts.length <= 1 || isHovered) return

        const timer = setInterval(() => {
            setCurrentIndex(prev => (prev + 1) % trendingPosts.length)
        }, 5000)

        return () => clearInterval(timer)
    }, [trendingPosts.length, isHovered])

    if (trendingPosts.length === 0) return null

    const currentPost = trendingPosts[currentIndex]
    const isLatest = isRecentPost(currentPost.publishedAt, 24)

    const handlePrev = () => {
        setCurrentIndex(prev => (prev === 0 ? trendingPosts.length - 1 : prev - 1))
    }

    const handleNext = () => {
        setCurrentIndex(prev => (prev + 1) % trendingPosts.length)
    }

    // Touch swipe handlers for mobile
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
            className="relative bg-[var(--bg-surface)] rounded-[24px] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] overflow-hidden"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            {/* Top Bar with Section Header & Slide Controls */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2.5">
                    <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FF9F0A]/10 border border-[#FF9F0A]/25 text-[#FF9F0A] text-[10px] font-semibold uppercase tracking-wider">
                        <Flame className="w-3 h-3 fill-current" aria-hidden="true" />
                        <span>Most Read &amp; Visited</span>
                    </span>
                    <span className="hidden sm:inline text-[var(--text-secondary)] text-xs tabular-nums">
                        Slide {currentIndex + 1} of {trendingPosts.length}
                    </span>
                </div>

                {/* Left/Right Arrow Navigation */}
                <div className="flex items-center gap-1.5">
                    <button
                        onClick={handlePrev}
                        className="w-7 h-7 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] flex items-center justify-center transition-colors active:scale-95"
                        title="Previous story"
                        aria-label="Previous story"
                    >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                        onClick={handleNext}
                        className="w-7 h-7 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] flex items-center justify-center transition-colors active:scale-95"
                        title="Next story"
                        aria-label="Next story"
                    >
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>
            </div>

            {/* Slide Content: Headline First -> Image -> Excerpt */}
            <div className="p-4 sm:p-6">
                
                {/* 1. Headline on Top */}
                <div className="mb-3 space-y-1.5">
                    <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold tracking-wider uppercase text-[var(--text-secondary)]">
                            {currentPost.category || 'GUIDES'}
                        </span>
                        {isLatest && (
                            <span 
                                className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider uppercase bg-[#FF9F0A]/10 text-[#FF9F0A] px-2 py-0.5 rounded-full"
                            >
                                <span className="w-1.5 h-1.5 rounded-full bg-[#FF9F0A] animate-ping" />
                                <BlogTimeAgo dateString={currentPost.publishedAt} prefix="Latest • " />
                            </span>
                        )}
                    </div>

                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] leading-snug hover:text-[#FF9F0A] transition-colors">
                        <Link href={`/blog/${currentPost.slug}`}>
                            {currentPost.title}
                        </Link>
                    </h2>
                </div>

                {/* 2. Cover Image */}
                <Link
                    href={`/blog/${currentPost.slug}`}
                    className="block relative aspect-[16/9] sm:aspect-[21/9] overflow-hidden rounded-xl bg-[var(--bg-canvas)] mb-3 border border-[var(--border-subtle)] group"
                >
                    <img
                        src={currentPost.coverImage}
                        alt={currentPost.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500 ease-out"
                    />
                    <div className="absolute top-3 left-3 bg-[#0B0B0F]/75 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider text-white tabular-nums border border-white/10">
                        {currentPost.viewsCount > 0 ? `${currentPost.viewsCount.toLocaleString()} reads` : 'Trending'}
                    </div>
                </Link>

                {/* 3. Excerpt Directly Below Image */}
                <p className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed line-clamp-2 sm:line-clamp-3 mb-3">
                    {currentPost.excerpt}
                </p>

                {/* 4. Byline & Slide Dots Indicator */}
                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center flex-wrap gap-2 text-[var(--text-secondary)] text-[11px] tabular-nums">
                        <span className="font-semibold text-[var(--text-primary)]">
                            By {currentPost.authorName || 'Kanelijo Editorial'}
                        </span>
                        <span>•</span>
                        <BlogTimeAgo 
                            dateString={currentPost.publishedAt}
                            className={isLatest ? "text-[#FF9F0A] font-semibold" : "text-[var(--text-secondary)]"}
                        />
                        <span>•</span>
                        <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {currentPost.readTime || '2 min read'}
                        </span>
                        {currentPost.viewsCount > 0 && (
                            <>
                                <span>•</span>
                                <span className="flex items-center gap-1 text-[var(--text-primary)] font-semibold">
                                    <Eye className="w-3 h-3 text-[#FF9F0A]" aria-hidden="true" />
                                    {currentPost.viewsCount.toLocaleString()} reads
                                </span>
                            </>
                        )}
                    </div>

                    {/* Dot Pagination */}
                    <div className="flex items-center gap-1.5">
                        {trendingPosts.map((_, dotIdx) => (
                            <button
                                key={dotIdx}
                                onClick={() => setCurrentIndex(dotIdx)}
                                className={`h-1.5 rounded-full transition-all ${
                                    dotIdx === currentIndex
                                        ? 'w-5 bg-gradient-to-r from-[#FF9F0A] to-[#FF6B4A]'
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
