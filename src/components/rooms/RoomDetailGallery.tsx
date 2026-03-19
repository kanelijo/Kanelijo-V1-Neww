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
        <div className="flex flex-col gap-2">
            {/* Main Display Area */}
            <div 
                className="relative w-full aspect-[4/3] sm:aspect-[16/9] rounded-lg overflow-hidden group shadow-sm bg-gray-100"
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
                            onClick={handlePrev}
                            className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 hover:bg-white rounded-full flex items-center justify-center text-gray-800 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <ChevronLeft className="w-6 h-6" />
                        </button>
                        <button 
                            onClick={handleNext}
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 hover:bg-white rounded-full flex items-center justify-center text-gray-800 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <ChevronRight className="w-6 h-6" />
                        </button>
                    </>
                )}

                <button 
                    onClick={() => setIsFullscreen(true)}
                    className="absolute top-4 right-4 w-10 h-10 bg-black/40 hover:bg-black/60 rounded-full flex items-center justify-center text-white backdrop-blur-sm transition-colors"
                >
                    <Maximize2 className="w-5 h-5" />
                </button>
                
                <div className="absolute bottom-4 right-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-white text-xs font-bold">
                    {currentIndex + 1} / {images.length}
                </div>
            </div>

            {/* Thumbnail Row */}
            {images.length > 1 && (
                <div className="flex gap-2 relative overflow-x-auto pb-2 hide-scrollbar">
                    {images.map((src, idx) => (
                        <button 
                            key={idx}
                            onClick={() => handleThumbnailClick(idx)}
                            className={`relative h-20 w-28 flex-shrink-0 rounded-md overflow-hidden transition-all duration-300 ${
                                currentIndex === idx ? 'ring-2 ring-blue-600 ring-offset-2 opacity-100' : 'opacity-60 hover:opacity-100'
                            }`}
                        >
                            <Image src={src} alt={`Thumb ${idx + 1}`} fill className="object-cover" sizes="150px" />
                        </button>
                    ))}
                </div>
            )}

            {/* Fullscreen Modal (Lightbox) */}
            {isFullscreen && (
                <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center backdrop-blur-sm">
                    {/* Top Bar */}
                    <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-center z-10 bg-gradient-to-b from-black/50 to-transparent">
                        <span className="text-white font-medium">{currentIndex + 1} / {images.length}</span>
                        <button 
                            onClick={() => setIsFullscreen(false)}
                            className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
                        >
                            <X className="w-6 h-6" />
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
                                onClick={handlePrev}
                                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
                            >
                                <ChevronLeft className="w-8 h-8" />
                            </button>
                            <button 
                                onClick={handleNext}
                                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
                            >
                                <ChevronRight className="w-8 h-8" />
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    )
}
