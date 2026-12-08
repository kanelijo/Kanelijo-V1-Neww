'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react'

interface RoomDetailGalleryProps {
    images: string[];
}

export default function RoomDetailGallery({ images }: RoomDetailGalleryProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [isAutoPlaying, setIsAutoPlaying] = useState(true)

    // Auto-play logic
    useEffect(() => {
        if (!isAutoPlaying || isFullscreen) return;

        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % images.length)
        }, 4000)

        return () => clearInterval(timer)
    }, [isAutoPlaying, isFullscreen, images.length])

    const handleNext = () => {
        setIsAutoPlaying(false)
        setCurrentIndex((prev) => (prev + 1) % images.length)
    }

    const handlePrev = () => {
        setIsAutoPlaying(false)
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)
    }

    const handleThumbnailClick = (index: number) => {
        setIsAutoPlaying(false)
        setCurrentIndex(index)
    }

    return (
        <div className="flex flex-col gap-3 rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 sm:p-3 shadow-[var(--shadow-bento)]">
            {/* Main Display Area */}
            <div 
                className="relative w-full h-[300px] sm:h-[450px] rounded-[18px] overflow-hidden group bg-[var(--bg-canvas)]"
                onMouseEnter={() => setIsAutoPlaying(false)}
                onMouseLeave={() => !isFullscreen && setIsAutoPlaying(true)}
            >
                {/* Images */}
                <div 
                    className="flex h-full transition-transform duration-500 ease-in-out"
                    style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                >
                    {images.map((src, idx) => (
                        <div key={idx} className="w-full h-full flex-shrink-0 relative">
                            <Image 
                                src={src} 
                                alt={`Room Image ${idx + 1}`} 
                                fill 
                                className="object-cover"
                                priority={idx === 0}
                                sizes="(max-width: 768px) 100vw, 1200px"
                            />
                        </div>
                    ))}
                </div>

                {/* Overlays / Buttons */}
                {images.length > 1 && (
                    <>
                        <button 
                            type="button"
                            onClick={handlePrev}
                            aria-label="Previous image"
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[var(--bg-surface-elevated)] border border-[var(--border-glass)] hover:bg-[var(--bg-surface)] rounded-full flex items-center justify-center text-[var(--text-primary)] backdrop-blur-xl shadow-md opacity-0 group-hover:opacity-100 transition-all"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button 
                            type="button"
                            onClick={handleNext}
                            aria-label="Next image"
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[var(--bg-surface-elevated)] border border-[var(--border-glass)] hover:bg-[var(--bg-surface)] rounded-full flex items-center justify-center text-[var(--text-primary)] backdrop-blur-xl shadow-md opacity-0 group-hover:opacity-100 transition-all"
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
                    {images.map((src, idx) => (
                        <button 
                            type="button"
                            key={idx}
                            onClick={() => handleThumbnailClick(idx)}
                            className={`relative h-20 w-28 flex-shrink-0 rounded-xl overflow-hidden transition-all duration-300 ${
                                currentIndex === idx ? 'ring-2 ring-[#FF9F0A] ring-offset-2 ring-offset-[var(--bg-surface)] opacity-100' : 'opacity-60 hover:opacity-100'
                            }`}
                        >
                            <Image src={src} alt={`Thumb ${idx + 1}`} fill className="object-cover" sizes="150px" />
                        </button>
                    ))}
                </div>
            )}

            {/* Fullscreen Modal (Lightbox) */}
            {isFullscreen && (
                <div className="fixed inset-0 z-50 bg-[#0B0B0F]/95 flex flex-col items-center justify-center backdrop-blur-xl">
                    {/* Top Bar */}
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

                    {/* Main Fullscreen Image */}
                    <div className="relative w-full max-w-5xl aspect-video px-4">
                        <Image 
                            src={images[currentIndex]} 
                            alt={`Fullscreen ${currentIndex + 1}`} 
                            fill 
                            className="object-contain"
                            sizes="100vw"
                        />
                    </div>

                    {/* Fullscreen Navigation */}
                    {images.length > 1 && (
                        <>
                            <button 
                                type="button"
                                onClick={handlePrev}
                                aria-label="Previous fullscreen image"
                                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 border border-white/15 rounded-full flex items-center justify-center text-white transition-colors"
                            >
                                <ChevronLeft className="w-7 h-7" />
                            </button>
                            <button 
                                type="button"
                                onClick={handleNext}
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
