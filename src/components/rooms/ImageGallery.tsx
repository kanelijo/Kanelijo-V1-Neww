'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'

interface ImageGalleryProps {
    images: string[]
    alt: string
}

export default function ImageGallery({ images, alt }: ImageGalleryProps) {
    const [currentIndex, setCurrentIndex] = useState(0)

    const goLeft = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
    }

    const goRight = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
    }

    const goToSlide = (e: React.MouseEvent, idx: number) => {
        e.preventDefault()
        e.stopPropagation()
        setCurrentIndex(idx)
    }

    // Helper to force aggressive compression on Cloudinary URLs for the grid
    const getOptimizedUrl = (url: string) => {
        if (url.includes('cloudinary.com')) {
            // Replace any existing transformations with our aggressive grid transformations
            return url.replace(/\/upload\/(v\d+|[^\/]+)\//, '/upload/f_auto,q_auto:low,w_600/')
        }
        return url
    }

    return (
        <div className="relative h-52 w-full bg-[var(--bg-canvas)] overflow-hidden group/gallery rounded-t-2xl">
            {/* Image Slider */}
            <div 
                className="flex w-full h-full transition-transform duration-300 ease-out"
                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
                {images.map((img, idx) => (
                    <div key={idx} className="w-full h-full flex-shrink-0 relative overflow-hidden">
                        <img
                            src={getOptimizedUrl(img)}
                            alt={`${alt} - Image ${idx + 1}`}
                            loading={idx === 0 ? "eager" : "lazy"}
                            decoding="async"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover/gallery:scale-105"
                        />
                    </div>
                ))}
            </div>

            {/* Navigation Arrows (visible on hover) */}
            {images.length > 1 && (
                <>
                    <button
                        type="button"
                        onClick={goLeft}
                        aria-label="Previous image"
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-glass)] backdrop-blur-xl shadow-sm flex items-center justify-center opacity-0 group-hover/gallery:opacity-100 transition-all z-20 hover:bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                        type="button"
                        onClick={goRight}
                        aria-label="Next image"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-glass)] backdrop-blur-xl shadow-sm flex items-center justify-center opacity-0 group-hover/gallery:opacity-100 transition-all z-20 hover:bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </>
            )}

            {/* Dot Indicators */}
            {images.length > 1 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20 px-2 py-1 rounded-full bg-[#141413]/40 backdrop-blur-md">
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
