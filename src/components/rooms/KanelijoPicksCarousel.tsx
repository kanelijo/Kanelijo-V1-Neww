/*
 * From Uiverse.io by Praashoo7 - https://uiverse.io/Praashoo7/average-mule-31
 * MIT License, Copyright (c) Praashoo7, Praashoo7 (Prashant), Praashoo7 (Prashant)
 */
'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { IndianRupee, MapPin, Star, Flame, ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState, useEffect } from 'react'

interface FeaturedRoom {
    id: string
    title: string
    location: string
    price: number
    type: string
    imageUrl: string
    rating: number
}

export default function KanelijoPicksCarousel({ rooms }: { rooms: FeaturedRoom[] }) {
    const scrollRef = useRef<HTMLDivElement>(null)
    const [canScrollLeft, setCanScrollLeft] = useState(false)
    const [canScrollRight, setCanScrollRight] = useState(true)

    const checkScroll = () => {
        if (!scrollRef.current) return
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
        setCanScrollLeft(scrollLeft > 10)
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10)
    }

    useEffect(() => {
        checkScroll()
        const el = scrollRef.current
        if (el) el.addEventListener('scroll', checkScroll, { passive: true })
        return () => { if (el) el.removeEventListener('scroll', checkScroll) }
    }, [rooms])

    const scroll = (dir: 'left' | 'right') => {
        if (!scrollRef.current) return
        const scrollAmount = 300
        scrollRef.current.scrollBy({ left: dir === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' })
    }

    if (rooms.length === 0) return null

    return (
        <div className="mb-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] rounded-xl flex items-center justify-center shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)]">
                        <Flame className="w-4 h-4 text-white" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">Kanelijo Picks</h2>
                        <p className="text-xs text-[var(--text-secondary)] font-medium -mt-0.5">Hand-picked rooms with verified quality</p>
                    </div>
                </div>
                <div className="hidden sm:flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => scroll('left')}
                        disabled={!canScrollLeft}
                        aria-label="Scroll picks left"
                        className="w-8 h-8 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => scroll('right')}
                        disabled={!canScrollRight}
                        aria-label="Scroll picks right"
                        className="w-8 h-8 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Carousel */}
            <div
                ref={scrollRef}
                className="flex gap-4 overflow-x-auto scrollbar-hide pt-2 pb-5 -mx-1 px-2 snap-x snap-mandatory"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {rooms.map((room) => (
                    <Link
                        href={`/rooms/${room.id}`}
                        key={room.id}
                        className="uiverse-room-main relative block group flex-shrink-0 w-56 sm:w-64 snap-start"
                    >
                        <div className="uiverse-room-back" aria-hidden="true" />
                        {/* Card */}
                        <div className="relative h-44 rounded-xl overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] group-hover:border-[#FF9F0A]/45 transition-all duration-300 bg-[var(--bg-surface)]">
                            <Image
                                src={room.imageUrl}
                                alt={room.title}
                                fill
                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                sizes="256px"
                            />
                            {/* Premium badge */}
                            <div className="absolute top-2.5 left-2.5 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] px-2.5 py-0.5 rounded-full shadow-sm">
                                <span className="text-[10px] font-semibold text-white uppercase tracking-wider">Pick</span>
                            </div>
                            {/* Uiverse Hover Expand Indicator */}
                            <div className="absolute top-2.5 right-2.5 z-10 uiverse-room-fl pointer-events-none">
                                <div className="uiverse-room-fullscreen">
                                    <svg className="uiverse-room-fullscreen-svg" viewBox="0 0 100 100" aria-hidden="true">
                                        <path d="M3.563-.004a3.573 3.573 0 0 0-3.527 4.09l-.004-.02v28.141c0 1.973 1.602 3.57 3.57 3.57s3.57-1.598 3.57-3.57V12.218v.004l22.461 22.461a3.571 3.571 0 0 0 6.093-2.527c0-.988-.398-1.879-1.047-2.523L12.218 7.172h19.989c1.973 0 3.57-1.602 3.57-3.57s-1.598-3.57-3.57-3.57H4.035a3.008 3.008 0 0 0-.473-.035zM96.333 0l-.398.035.02-.004h-28.16a3.569 3.569 0 0 0-3.57 3.57 3.569 3.569 0 0 0 3.57 3.57h19.989L65.323 29.632a3.555 3.555 0 0 0-1.047 2.523 3.571 3.571 0 0 0 6.093 2.527L92.83 12.221v19.985a3.569 3.569 0 0 0 3.57 3.57 3.569 3.569 0 0 0 3.57-3.57V4.034v.004a3.569 3.569 0 0 0-3.539-4.043l-.105.004zM3.548 64.23A3.573 3.573 0 0 0 .029 67.8v28.626-.004l.016.305-.004-.016.004.059v-.012l.039.289-.004-.023.023.121-.004-.023c.074.348.191.656.34.938l-.008-.02.055.098-.008-.02.148.242-.008-.012.055.082-.008-.012c.199.285.43.531.688.742l.008.008.031.027.004.004c.582.461 1.32.742 2.121.762h.004l.078.004h28.61a3.569 3.569 0 0 0 3.57-3.57 3.569 3.569 0 0 0-3.57-3.57H12.224l22.461-22.461a3.569 3.569 0 0 0-2.492-6.125l-.105.004h.008a3.562 3.562 0 0 0-2.453 1.074L7.182 87.778V67.793a3.571 3.571 0 0 0-3.57-3.57h-.055.004zm92.805 0a3.573 3.573 0 0 0-3.519 3.57v19.993-.004L70.373 65.328a3.553 3.553 0 0 0-2.559-1.082h-.004a3.573 3.573 0 0 0-3.566 3.57c0 1.004.414 1.91 1.082 2.555l22.461 22.461H67.802a3.57 3.57 0 1 0 0 7.14h28.606c.375 0 .742-.059 1.082-.168l-.023.008.027-.012-.02.008.352-.129-.023.008.039-.02-.02.008.32-.156-.02.008.023-.016-.008.008c.184-.102.34-.207.488-.32l-.008.008.137-.113-.008.004.223-.211.008-.008c.156-.164.301-.34.422-.535l.008-.016-.008.016.008-.02.164-.285.008-.02-.008.016.008-.02c.098-.188.184-.406.246-.633l.008-.023-.004.008.008-.023a3.44 3.44 0 0 0 .121-.852v-.004l.004-.078V67.804a3.569 3.569 0 0 0-3.57-3.57h-.055.004z" />
                                    </svg>
                                </div>
                            </div>
                            {/* Gradient overlay */}
                            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B0B0F]/85 via-[#0B0B0F]/45 to-transparent" />
                            {/* Info */}
                            <div className="absolute bottom-0 left-0 right-0 p-3">
                                <h3 className="text-white font-semibold tracking-[-0.01em] text-sm leading-tight mb-0.5 line-clamp-1">{room.title}</h3>
                                <div className="flex items-center text-white/75 text-xs mb-1.5">
                                    <MapPin className="w-3 h-3 mr-1 flex-shrink-0 text-[#FF9F0A]" />
                                    <span className="line-clamp-1">{room.location}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="text-white font-semibold text-sm flex items-center tabular-nums">
                                        <IndianRupee className="w-3.5 h-3.5" />
                                        {room.price.toLocaleString('en-IN')}
                                        <span className="text-[10px] font-medium text-white/70 ml-1">/mo</span>
                                    </div>
                                    {room.rating > 0 && (
                                        <div className="flex items-center gap-0.5 bg-[#0B0B0F]/60 backdrop-blur-md border border-white/15 px-1.5 py-0.5 rounded-full text-[11px] font-semibold text-[#FF9F0A] tabular-nums">
                                            <Star className="w-3 h-3 fill-current" />
                                            {room.rating.toFixed(1)}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}
