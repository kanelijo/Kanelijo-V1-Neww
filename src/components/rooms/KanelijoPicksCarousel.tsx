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
                    <div className="w-9 h-9 bg-[#FAF0E9] dark:bg-[#231B16] border border-[#D99B84]/45 dark:border-[#B24B2B]/35 rounded-xl flex items-center justify-center">
                        <Flame className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B]" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">Kanelijo picks</h2>
                        <p className="text-xs text-[var(--text-secondary)] font-medium -mt-0.5">Verified rooms picked by our team</p>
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
                className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 -mx-1 px-1 snap-x snap-mandatory"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {rooms.map((room) => (
                    <Link
                        href={`/rooms/${room.id}`}
                        key={room.id}
                        className="relative group flex-shrink-0 w-56 sm:w-64 snap-start"
                    >
                        {/* Card */}
                        <div className="relative h-44 rounded-2xl overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] group-hover:border-[var(--border-strong)] transition-colors duration-200 bg-[var(--bg-surface)]">
                            <Image
                                src={room.imageUrl}
                                alt={room.title}
                                fill
                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                sizes="256px"
                            />
                            {/* Pick badge */}
                            <div className="absolute top-2.5 left-2.5 bg-[#B24B2B] px-2.5 py-0.5 rounded-full">
                                <span className="text-[10px] font-semibold text-white uppercase tracking-wider">Pick</span>
                            </div>
                            {/* Gradient overlay */}
                            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#141413]/85 via-[#141413]/40 to-transparent" />
                            {/* Info */}
                            <div className="absolute bottom-0 left-0 right-0 p-3">
                                <h3 className="text-white font-semibold tracking-[-0.01em] text-sm leading-tight mb-0.5 line-clamp-1">{room.title}</h3>
                                <div className="flex items-center text-white/80 text-xs mb-1.5">
                                    <MapPin className="w-3 h-3 mr-1 flex-shrink-0 text-[#E07A5B]" />
                                    <span className="line-clamp-1">{room.location}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="text-white font-semibold text-sm flex items-center tabular-nums">
                                        <IndianRupee className="w-3.5 h-3.5" />
                                        {room.price.toLocaleString('en-IN')}
                                        <span className="text-[10px] font-medium text-white/70 ml-1">/mo</span>
                                    </div>
                                    {room.rating > 0 && (
                                        <div className="flex items-center gap-0.5 bg-[#141413]/70 backdrop-blur-md border border-white/15 px-1.5 py-0.5 rounded-full text-[11px] font-semibold text-[#F5F4F0] tabular-nums">
                                            <Star className="w-3 h-3 fill-[#D9822B] text-[#D9822B]" />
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
