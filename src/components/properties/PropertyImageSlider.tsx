'use client'

import { useCallback, useState, useEffect, useMemo } from 'react'
import { getOptimizedImageUrl } from '@/lib/cloudinary-url'

interface PropertyImageSliderProps {
    images: string[]
    title: string
}

export default function PropertyImageSlider({ images, title }: PropertyImageSliderProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [touchStart, setTouchStart] = useState(0)
    const [touchEnd, setTouchEnd] = useState(0)

    const goLeft = useCallback(() => {
        setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
    }, [images.length])
    const goRight = useCallback(() => {
        setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
    }, [images.length])

    // Swipe support
    const handleTouchStart = (e: React.TouchEvent) => setTouchStart(e.targetTouches[0].clientX)
    const handleTouchMove = (e: React.TouchEvent) => setTouchEnd(e.targetTouches[0].clientX)
    const handleTouchEnd = () => {
        if (!touchStart || !touchEnd) return
        const distance = touchStart - touchEnd
        if (Math.abs(distance) > 50) {
            if (distance > 0) goRight()
            else goLeft()
        }
        setTouchStart(0)
        setTouchEnd(0)
    }

    // Keyboard support in fullscreen
    useEffect(() => {
        if (!isFullscreen) return
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft') goLeft()
            else if (e.key === 'ArrowRight') goRight()
            else if (e.key === 'Escape') setIsFullscreen(false)
        }
        window.addEventListener('keydown', handleKey)
        return () => window.removeEventListener('keydown', handleKey)
    }, [isFullscreen, goLeft, goRight])

    // Lock body scroll when fullscreen
    useEffect(() => {
        document.body.style.overflow = isFullscreen ? 'hidden' : ''
        return () => { document.body.style.overflow = '' }
    }, [isFullscreen])

    const heroUrls = useMemo(
        () => (images || []).map((url) => getOptimizedImageUrl(url, 1000, 'auto')),
        [images]
    )
    const thumbUrls = useMemo(
        () => (images || []).map((url) => getOptimizedImageUrl(url, 200, 'auto:eco')),
        [images]
    )

    // Preload all hero images eagerly so Next/Prev/Fullscreen switch instantly
    useEffect(() => {
        if (heroUrls.length <= 1) return
        heroUrls.forEach((url) => {
            const img = new window.Image()
            img.decoding = 'async'
            img.src = url
        })
    }, [heroUrls])

    if (!images || images.length === 0) return null

    return (
        <>
            {/* Main Slider */}
            <div className="bg-[var(--bg-surface)] rounded-[24px] shadow-[var(--shadow-bento)] border border-[var(--border-subtle)] overflow-hidden">
                {/* Hero Image */}
                <div
                    className="relative aspect-[16/10] md:aspect-video w-full overflow-hidden cursor-pointer group bg-[var(--bg-canvas)]"
                    onClick={() => setIsFullscreen(true)}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                >
                    <div
                        className="flex h-full transition-transform duration-300 ease-out"
                        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                    >
                        {heroUrls.map((src, idx) => (
                            <div key={`${src}-${idx}`} className="w-full h-full flex-shrink-0">
                                <img
                                    src={src}
                                    alt={`${title} - Image ${idx + 1}`}
                                    loading="eager"
                                    fetchPriority={idx === 0 ? 'high' : 'low'}
                                    decoding="async"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        ))}
                    </div>

                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />

                    {/* Zoom hint */}
                    <div className="absolute top-4 right-4 bg-[#0B0B0F]/60 border border-white/15 backdrop-blur-md text-white text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <i className="fa-solid fa-magnifying-glass-plus text-xs" /> View Full
                    </div>

                    {/* Counter */}
                    <div className="absolute bottom-4 right-4 bg-[#0B0B0F]/65 border border-white/15 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full tabular-nums">
                        {currentIndex + 1} / {images.length}
                    </div>

                    {/* Navigation Arrows */}
                    {images.length > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); goLeft() }}
                                aria-label="Previous image"
                                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-glass)] backdrop-blur-xl shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all z-10 hover:bg-[var(--bg-surface)] text-[var(--text-primary)]"
                            >
                                <i className="fa-solid fa-chevron-left text-sm" />
                            </button>
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); goRight() }}
                                aria-label="Next image"
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-glass)] backdrop-blur-xl shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all z-10 hover:bg-[var(--bg-surface)] text-[var(--text-primary)]"
                            >
                                <i className="fa-solid fa-chevron-right text-sm" />
                            </button>
                        </>
                    )}
                </div>

                {/* Thumbnail Strip */}
                {images.length > 1 && (
                    <div className="flex gap-2 p-3 overflow-x-auto scrollbar-hide">
                        {images.map((img, idx) => (
                            <button
                                type="button"
                                key={idx}
                                onClick={() => setCurrentIndex(idx)}
                                className={`relative flex-shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden transition-all ${
                                    currentIndex === idx
                                        ? 'ring-2 ring-[#FF9F0A] ring-offset-2 ring-offset-[var(--bg-surface)] opacity-100'
                                        : 'opacity-60 hover:opacity-95'
                                }`}
                            >
                                <img
                                    src={thumbUrls[idx]}
                                    alt={`Thumbnail ${idx + 1}`}
                                    loading="eager"
                                    decoding="async"
                                    className="w-full h-full object-cover"
                                />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Fullscreen Lightbox */}
            {isFullscreen && (
                <div
                    className="fixed inset-0 z-[9999] bg-[#0B0B0F]/95 backdrop-blur-xl flex items-center justify-center"
                    onClick={() => setIsFullscreen(false)}
                >
                    {/* Close */}
                    <button
                        type="button"
                        onClick={() => setIsFullscreen(false)}
                        aria-label="Close fullscreen"
                        className="absolute top-4 right-4 z-50 w-10 h-10 bg-white/10 hover:bg-white/20 border border-white/15 rounded-full flex items-center justify-center text-white transition-colors"
                    >
                        <i className="fa-solid fa-xmark text-lg" />
                    </button>

                    {/* Counter */}
                    <div className="absolute top-4 left-4 z-50 text-white text-sm font-semibold bg-white/10 border border-white/15 px-4 py-1.5 rounded-full tabular-nums backdrop-blur-md">
                        {currentIndex + 1} / {images.length}
                    </div>

                    {/* Image */}
                    <div
                        className="relative w-full h-full flex items-center justify-center px-4 md:px-16"
                        onClick={(e) => e.stopPropagation()}
                        onTouchStart={handleTouchStart}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                    >
                        <img
                            src={heroUrls[currentIndex]}
                            alt={`${title} - Image ${currentIndex + 1}`}
                            className="max-w-full max-h-[85vh] object-contain rounded-xl"
                        />
                    </div>

                    {/* Fullscreen Arrows */}
                    {images.length > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); goLeft() }}
                                aria-label="Previous fullscreen image"
                                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/25 border border-white/15 rounded-full flex items-center justify-center text-white transition-colors z-50"
                            >
                                <i className="fa-solid fa-chevron-left text-lg" />
                            </button>
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); goRight() }}
                                aria-label="Next fullscreen image"
                                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/25 border border-white/15 rounded-full flex items-center justify-center text-white transition-colors z-50"
                            >
                                <i className="fa-solid fa-chevron-right text-lg" />
                            </button>
                        </>
                    )}

                    {/* Fullscreen Dots */}
                    {images.length > 1 && (
                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-50">
                            {images.map((_, idx) => (
                                <button
                                    type="button"
                                    key={idx}
                                    onClick={(e) => { e.stopPropagation(); setCurrentIndex(idx) }}
                                    aria-label={`Jump to image ${idx + 1}`}
                                    className={`h-2 rounded-full transition-all ${
                                        currentIndex === idx
                                            ? 'bg-white w-6'
                                            : 'bg-white/40 w-2 hover:bg-white/60'
                                    }`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            )}
        </>
    )
}
