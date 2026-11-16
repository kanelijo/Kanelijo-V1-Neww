'use client'

import { useState, useRef, useEffect } from 'react'
// Icons powered by Font Awesome Kit
import Image from 'next/image'

interface PropertyImageSliderProps {
    images: string[]
    title: string
}

export default function PropertyImageSlider({ images, title }: PropertyImageSliderProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [touchStart, setTouchStart] = useState(0)
    const [touchEnd, setTouchEnd] = useState(0)

    const goLeft = () => setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
    const goRight = () => setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))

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
    }, [isFullscreen])

    // Lock body scroll when fullscreen
    useEffect(() => {
        document.body.style.overflow = isFullscreen ? 'hidden' : ''
        return () => { document.body.style.overflow = '' }
    }, [isFullscreen])

    const getOptimizedUrl = (url: string, width: number) => {
        if (url.includes('cloudinary.com')) {
            return url.replace(/\/upload\/(v\d+|[^\/]+)\//, `/upload/f_auto,q_auto,w_${width}/`)
        }
        return url
    }

    if (!images || images.length === 0) return null

    return (
        <>
            {/* Main Slider */}
            <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100/80 overflow-hidden">
                {/* Hero Image */}
                <div
                    className="relative aspect-[16/10] md:aspect-video w-full overflow-hidden cursor-pointer group"
                    onClick={() => setIsFullscreen(true)}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                >
                    <img
                        src={getOptimizedUrl(images[currentIndex], 1200)}
                        alt={`${title} - Image ${currentIndex + 1}`}
                        fetchPriority="high"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-500"
                    />

                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />

                    {/* Zoom hint */}
                    <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <i className="fa-solid fa-magnifying-glass-plus text-xs mr-1" /> View Full
                    </div>

                    {/* Counter */}
                    <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full">
                        {currentIndex + 1} / {images.length}
                    </div>

                    {/* Navigation Arrows */}
                    {images.length > 1 && (
                        <>
                            <button
                                onClick={(e) => { e.stopPropagation(); goLeft() }}
                                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-white hover:scale-110"
                            >
                                <i className="fa-solid fa-chevron-left text-sm text-gray-700" />
                            </button>
                            <button
                                onClick={(e) => { e.stopPropagation(); goRight() }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-white hover:scale-110"
                            >
                                <i className="fa-solid fa-chevron-right text-sm text-gray-700" />
                            </button>
                        </>
                    )}
                </div>

                {/* Thumbnail Strip */}
                {images.length > 1 && (
                    <div className="flex gap-2 p-3 overflow-x-auto scrollbar-hide">
                        {images.map((img, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentIndex(idx)}
                                className={`relative flex-shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden transition-all ${
                                    currentIndex === idx
                                        ? 'ring-2 ring-[#E83A30] ring-offset-2 opacity-100'
                                        : 'opacity-60 hover:opacity-90'
                                }`}
                            >
                                <img
                                    src={getOptimizedUrl(img, 200)}
                                    alt={`Thumbnail ${idx + 1}`}
                                    loading="lazy"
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
                    className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-sm flex items-center justify-center"
                    onClick={() => setIsFullscreen(false)}
                >
                    {/* Close */}
                    <button
                        onClick={() => setIsFullscreen(false)}
                        className="absolute top-4 right-4 z-50 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
                    >
                        <i className="fa-solid fa-xmark text-lg" />
                    </button>

                    {/* Counter */}
                    <div className="absolute top-4 left-4 z-50 text-white text-sm font-bold bg-white/10 px-4 py-2 rounded-full">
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
                            src={getOptimizedUrl(images[currentIndex], 1920)}
                            alt={`${title} - Image ${currentIndex + 1}`}
                            className="max-w-full max-h-[85vh] object-contain rounded-lg"
                        />
                    </div>

                    {/* Fullscreen Arrows */}
                    {images.length > 1 && (
                        <>
                            <button
                                onClick={(e) => { e.stopPropagation(); goLeft() }}
                                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/25 rounded-full flex items-center justify-center text-white transition-colors z-50"
                            >
                                <i className="fa-solid fa-chevron-left text-lg" />
                            </button>
                            <button
                                onClick={(e) => { e.stopPropagation(); goRight() }}
                                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/25 rounded-full flex items-center justify-center text-white transition-colors z-50"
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
                                    key={idx}
                                    onClick={(e) => { e.stopPropagation(); setCurrentIndex(idx) }}
                                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                                        currentIndex === idx
                                            ? 'bg-white w-6'
                                            : 'bg-white/40 hover:bg-white/60'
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
