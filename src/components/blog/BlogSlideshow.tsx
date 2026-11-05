'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Eye, Clock, Flame } from 'lucide-react'
import { BlogPost, formatTimeAgo, formatFullDateTime, isRecentPost } from '@/lib/blogs'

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
            className="relative bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            {/* Top Bar with Section Header & Slide Controls */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-stone-100">
                <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FDECE7] text-[#D95338] text-[10px] font-black uppercase tracking-wider">
                        <Flame className="w-3 h-3 fill-current" />
                        Most Read &amp; Visited
                    </span>
                    <span className="hidden sm:inline text-stone-400 text-xs">
                        Slide {currentIndex + 1} of {trendingPosts.length}
                    </span>
                </div>

                {/* Left/Right Arrow Navigation */}
                <div className="flex items-center gap-1">
                    <button
                        onClick={handlePrev}
                        className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-colors active:scale-95"
                        title="Previous story"
                        aria-label="Previous story"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                        onClick={handleNext}
                        className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-colors active:scale-95"
                        title="Next story"
                        aria-label="Next story"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Slide Content: Headline First -> Image -> Excerpt */}
            <div className="p-4 sm:p-6">
                
                {/* 1. Headline on Top (Home page font-serif font-normal style) */}
                <div className="mb-3 space-y-1">
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black tracking-widest uppercase text-stone-500">
                            {currentPost.category || 'GUIDES'}
                        </span>
                        {isLatest && (
                            <span 
                                className="inline-flex items-center gap-1 text-[9px] font-black tracking-wider uppercase bg-[#FDECE7] text-[#D95338] px-2 py-0.2 rounded-full"
                                title={`Published on ${formatFullDateTime(currentPost.publishedAt)}`}
                            >
                                <span className="w-1.5 h-1.5 rounded-full bg-[#E05A38] animate-ping" />
                                Latest
                            </span>
                        )}
                    </div>

                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-serif text-[#111111] font-normal leading-snug hover:text-[#E05A38] transition-colors">
                        <Link href={`/blog/${currentPost.slug}`}>
                            {currentPost.title}
                        </Link>
                    </h2>
                </div>

                {/* 2. Cover Image with Reduced Curveness */}
                <Link
                    href={`/blog/${currentPost.slug}`}
                    className="block relative aspect-[16/9] sm:aspect-[21/9] overflow-hidden rounded-xl bg-stone-100 mb-3 shadow-2xs group"
                >
                    <img
                        src={currentPost.coverImage}
                        alt={currentPost.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500 ease-out"
                    />
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-white">
                        {currentPost.viewsCount > 0 ? `${currentPost.viewsCount.toLocaleString()} reads` : 'Trending'}
                    </div>
                </Link>

                {/* 3. Excerpt Directly Below Image */}
                <p className="text-stone-600 text-xs sm:text-sm leading-relaxed line-clamp-2 sm:line-clamp-3 mb-3">
                    {currentPost.excerpt}
                </p>

                {/* 4. Byline & Slide Dots Indicator with Timestamp */}
                <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-stone-500 text-[11px]">
                        <span className="font-bold text-stone-800">By {currentPost.authorName || 'Kanelijo Editorial'}</span>
                        <span>•</span>
                        <span 
                            className={isLatest ? "text-[#E05A38] font-bold" : "text-stone-500"}
                            title={`Published: ${formatFullDateTime(currentPost.publishedAt)}`}
                        >
                            {formatTimeAgo(currentPost.publishedAt)}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-stone-400" />
                            {currentPost.readTime || '2 min read'}
                        </span>
                        {currentPost.viewsCount > 0 && (
                            <>
                                <span>•</span>
                                <span className="flex items-center gap-1 text-stone-600 font-semibold">
                                    <Eye className="w-3 h-3 text-[#D95338]" />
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
                                        ? 'w-5 bg-[#E05A38]'
                                        : 'w-1.5 bg-stone-200 hover:bg-stone-400'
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
