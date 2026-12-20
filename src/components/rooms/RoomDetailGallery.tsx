'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react'
import { getOptimizedImageUrl } from '@/lib/cloudinary-url'

interface RoomDetailGalleryProps {
    images: string[]
}

export default function RoomDetailGallery({ images }: RoomDetailGalleryProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [isAutoPlaying, setIsAutoPlaying] = useState(true)
    const [touchStart, setTouchStart] = useState(0)
    const [touchEnd, setTouchEnd] = useState(0)

    const heroUrls = useMemo(
        () => images.map((src) => getOptimizedImageUrl(src, 1000, 'auto')),
        [images]
    )
    const thumbUrls = useMemo(
        () => images.map((src) => getOptimizedImageUrl(src, 200, 'auto:eco')),
        [images]
    )

    // Preload every room image immediately into browser cache so Next/Prev/Fullscreen switch instantly
    useEffect(() => {
        if (heroUrls.length <= 1) return
        const preloaders = heroUrls.map((url) => {
            const img = new window.Image()
            img.decoding = 'async'
            img.src = url
            return img
        })
        return () => {
            preloaders.length = 0
        }
    }, [heroUrls])

    const handleNext = useCallback(() => {
        setIsAutoPlaying(false)
        setCurrentIndex((prev) => (prev + 1) % images.length)
    }, [images.length])

    const handlePrev = useCallback(() => {
        setIsAutoPlaying(false)
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)
    }, [images.length])

    // Auto-play logic
    useEffect(() => {
        if (!isAutoPlaying || isFullscreen || images.length <= 1) return

        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % images.length)
        }, 4000)

        return () => clearInterval(timer)
    }, [isAutoPlaying, isFullscreen, images.length])

    // Keyboard navigation in fullscreen
    useEffect(() => {
        if (!isFullscreen) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') handleNext()
            else if (e.key === 'ArrowLeft') handlePrev()
            else if (e.key === 'Escape') setIsFullscreen(false)
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [isFullscreen, handleNext, handlePrev])

    const handleTouchStart = (e: React.TouchEvent) => setTouchStart(e.targetTouches[0].clientX)
    const handleTouchMove = (e: React.TouchEvent) => setTouchEnd(e.targetTouches[0].clientX)
    const handleTouchEnd = () => {
        if (!touchStart || !touchEnd) return
        const distance = touchStart - touchEnd
        if (Math.abs(distance) > 50) {
            if (distance > 0) handleNext()
            else handlePrev()
        }
        setTouchStart(0)
        setTouchEnd(0)
    }

    const handleThumbnailClick = (index: number) => {
        setIsAutoPlaying(false)
        setCurrentIndex(index)
    }

    if (!images || images.length === 0) return null

    return (
        <div className="flex flex-col gap-3 rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 sm:p-3 shadow-[var(--shadow-bento)]">
            {/* Main Display Area */}
            <div
                className="relative w-full h-[300px] sm:h-[450px] rounded-[18px] overflow-hidden group bg-[var(--bg-canvas)]"
                onMouseEnter={() => setIsAutoPlaying(false)}
                onMouseLeave={() => !isFullscreen && setIsAutoPlaying(true)}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                {/* All slides mounted & fetched eagerly straight from Cloudinary CDN (bypasses /_next/image AVIF cold miss) */}
                <div
                    className="flex h-full transition-transform duration-300 ease-out"
                    style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                >
                    {heroUrls.map((src, idx) => (
                        <div key={`${src}-${idx}`} className="w-full h-full flex-shrink-0 relative">
                            <img
                                src={src}
                                alt={`Room Image ${idx + 1}`}
                                loading="eager"
                                decoding="async"
                                fetchPriority={idx === 0 ? 'high' : 'low'}
                                className="w-full h-full object-cover select-none"
                                draggable={false}
                            />
                        </div>
                    ))}
                </div>

                {/* Navigation Arrows (always visible on mobile, reveal smoothly on desktop hover) */}
                {images.length > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={handlePrev}
                            aria-label="Previous image"
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[var(--bg-surface-elevated)] border border-[var(--border-glass)] hover:bg-[var(--bg-surface)] rounded-full flex items-center justify-center text-[var(--text-primary)] backdrop-blur-xl shadow-md opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                            type="button"
                            onClick={handleNext}
                            aria-label="Next image"
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[var(--bg-surface-elevated)] border border-[var(--border-glass)] hover:bg-[var(--bg-surface)] rounded-full flex items-center justify-center text-[var(--text-primary)] backdrop-blur-xl shadow-md opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </>
                )}

                <button
                    type="button"
                    onClick={() => setIsFullscreen(true)}
                    aria-label="Open fullscreen gallery"
                    className="absolute top-4 right-4 w-10 h-10 bg-[#0B0B0F]/50 hover:bg-[#0B0B0F]/75 border border-white/15 rounded-full flex items-center justify-center text-white backdrop-blur-xl transition-colors"
                >
                    <Maximize2 className="w-4 h-4" />
                </button>

                <div className="absolute bottom-4 right-4 px-3 py-1 bg-[#0B0B0F]/65 border border-white/15 backdrop-blur-xl rounded-full text-white text-xs font-semibold tabular-nums">
                    {currentIndex + 1} / {images.length}
                </div>
            </div>

            {/* Thumbnail Row */}
            {images.length > 1 && (
                <div className="flex gap-2 relative overflow-x-auto pb-1 hide-scrollbar">
                    {thumbUrls.map((src, idx) => (
                        <button
                            type="button"
                            key={`${src}-${idx}`}
                            onClick={() => handleThumbnailClick(idx)}
                            className={`relative h-20 w-28 flex-shrink-0 rounded-xl overflow-hidden transition-all duration-200 ${
                                currentIndex === idx ? 'ring-2 ring-[#FF9F0A] ring-offset-2 ring-offset-[var(--bg-surface)] opacity-100' : 'opacity-60 hover:opacity-100'
                            }`}
                        >
                            <img
                                src={src}
                                alt={`Thumb ${idx + 1}`}
                                loading="eager"
                                decoding="async"
                                className="w-full h-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            )}

            {/* Fullscreen Modal (reuses the exact preloaded hero URLs for instant switching) */}
            {isFullscreen && (
                <div
                    className="fixed inset-0 z-50 bg-[#0B0B0F]/95 flex flex-col items-center justify-center backdrop-blur-xl"
                    onClick={() => setIsFullscreen(false)}
                >
                    <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-center z-10 bg-gradient-to-b from-black/60 to-transparent">
                        <span className="text-white font-medium text-sm tabular-nums bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-full backdrop-blur-md">
                            {currentIndex + 1} / {images.length}
                        </span>
                        <button
                            type="button"
                            onClick={() => setIsFullscreen(false)}
                            aria-label="Close fullscreen"
                            className="w-10 h-10 bg-white/10 hover:bg-white/20 border border-white/15 rounded-full flex items-center justify-center text-white transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div
                        className="relative w-full max-w-5xl h-[80vh] px-4 flex items-center justify-center"
                        onClick={(e) => e.stopPropagation()}
                        onTouchStart={handleTouchStart}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                    >
                        <img
                            src={heroUrls[currentIndex]}
                            alt={`Fullscreen ${currentIndex + 1}`}
                            className="max-w-full max-h-full object-contain rounded-xl select-none"
                            draggable={false}
                        />
                    </div>

                    {images.length > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); handlePrev() }}
                                aria-label="Previous fullscreen image"
                                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 border border-white/15 rounded-full flex items-center justify-center text-white transition-colors"
                            >
                                <ChevronLeft className="w-7 h-7" />
                            </button>
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); handleNext() }}
                                aria-label="Next fullscreen image"
                                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 border border-white/15 rounded-full flex items-center justify-center text-white transition-colors"
                            >
                                <ChevronRight className="w-7 h-7" />
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    )
}
