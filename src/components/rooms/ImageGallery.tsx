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
        <div className="relative h-52 w-full bg-gray-100 overflow-hidden group/gallery rounded-t-xl">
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
                        onClick={goLeft}
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 backdrop-blur shadow-md flex items-center justify-center opacity-0 group-hover/gallery:opacity-100 transition-opacity z-20 hover:bg-white"
                    >
                        <ChevronLeft className="w-4 h-4 text-gray-700" />
                    </button>
                    <button
                        onClick={goRight}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 backdrop-blur shadow-md flex items-center justify-center opacity-0 group-hover/gallery:opacity-100 transition-opacity z-20 hover:bg-white"
                    >
                        <ChevronRight className="w-4 h-4 text-gray-700" />
                    </button>
                </>
            )}

            {/* Dot Indicators */}
            {images.length > 1 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                    {images.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={(e) => goToSlide(e, idx)}
                            className={`w-2 h-2 rounded-full transition-all ${
                                currentIndex === idx
                                    ? 'bg-white w-4'
                                    : 'bg-white/60 hover:bg-white/80'
                            }`}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}
