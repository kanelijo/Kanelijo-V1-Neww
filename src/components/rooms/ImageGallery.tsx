'use client'

import { useState, useMemo, useRef, useCallback } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getOptimizedImageUrl } from '@/lib/cloudinary-url'

interface ImageGalleryProps {
    images: string[]
    alt: string
}

export default function ImageGallery({ images, alt }: ImageGalleryProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [hasInteracted, setHasInteracted] = useState(false)
    const preloadedRef = useRef(false)

    const optimizedUrls = useMemo(
        () => images.map((img) => getOptimizedImageUrl(img, 600, 'auto:eco')),
        [images]
    )

    // Preload all slides the moment the user hovers or touches this card so clicking Next is instant
    const preloadAll = useCallback(() => {
        if (preloadedRef.current || optimizedUrls.length <= 1) return
        preloadedRef.current = true
        setHasInteracted(true)
        optimizedUrls.slice(1).forEach((url) => {
            const img = new window.Image()
            img.decoding = 'async'
            img.src = url
        })
    }, [optimizedUrls])

    const goLeft = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        preloadAll()
        setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
    }

    const goRight = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        preloadAll()
        setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
    }

    const goToSlide = (e: React.MouseEvent, idx: number) => {
        e.preventDefault()
        e.stopPropagation()
        preloadAll()
        setCurrentIndex(idx)
    }

    const nextIdx = images.length > 1 ? (currentIndex + 1) % images.length : 0
    const prevIdx = images.length > 1 ? (currentIndex - 1 + images.length) % images.length : 0

    return (
        <div
            className="relative h-52 w-full bg-[var(--bg-canvas)] overflow-hidden group/gallery rounded-t-xl"
            onMouseEnter={preloadAll}
            onTouchStart={preloadAll}
        >
            {/* Image Slider */}
            <div
                className="flex w-full h-full transition-transform duration-300 ease-out"
                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
                {optimizedUrls.map((src, idx) => {
                    const shouldEagerLoad =
                        hasInteracted || idx === currentIndex || idx === nextIdx || idx === prevIdx
                    return (
                        <div key={`${src}-${idx}`} className="w-full h-full flex-shrink-0 relative overflow-hidden">
                            <img
                                src={src}
                                alt={`${alt} - Image ${idx + 1}`}
                                loading={shouldEagerLoad ? 'eager' : 'lazy'}
                                decoding="async"
                                fetchPriority={idx === 0 ? 'high' : 'low'}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover/gallery:scale-105"
                            />
                        </div>
                    )
                })}
            </div>

            {/* Navigation Arrows (always visible on mobile, reveal on desktop hover) */}
            {images.length > 1 && (
                <>
                    <button
                        type="button"
                        onClick={goLeft}
                        aria-label="Previous image"
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-glass)] backdrop-blur-xl shadow-sm flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover/gallery:opacity-100 transition-all z-20 hover:bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                        type="button"
                        onClick={goRight}
                        aria-label="Next image"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-glass)] backdrop-blur-xl shadow-sm flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover/gallery:opacity-100 transition-all z-20 hover:bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </>
            )}

            {/* Dot Indicators */}
            {images.length > 1 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20 px-2 py-1 rounded-full bg-[#0B0B0F]/35 backdrop-blur-md">
                    {images.map((_, idx) => (
                        <button
                            type="button"
                            key={idx}
                            onClick={(e) => goToSlide(e, idx)}
                            aria-label={`View image ${idx + 1}`}
                            className={`h-1.5 rounded-full transition-all ${
                                currentIndex === idx
                                    ? 'bg-white w-4'
                                    : 'bg-white/55 w-1.5 hover:bg-white/85'
                            }`}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}
