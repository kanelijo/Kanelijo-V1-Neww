'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import RoomCard from '@/components/rooms/RoomCard'
// Icons replaced with Font Awesome

const InnerMap = dynamic(() => import('@/components/maps/InnerMap'), {
    ssr: false,
    loading: () => (
        <div className="h-full w-full flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-secondary)] font-semibold">
            <div className="w-7 h-7 rounded-full border-[3px] border-[#FF9F0A] border-t-transparent animate-spin mr-3"></div>
            Loading interactive map...
        </div>
    )
})


interface RoomData {
    id: string
    title: string
    type: string
    location: string
    price: number
    rating: number
    imageUrl: string
    images: string[]
    amenities: string[]
    initialIsSaved: boolean
    latitude?: number | null
    longitude?: number | null
    distance_km?: number | null
    relevance_score?: number | null
}

const ROOMS_PER_PAGE = 10

export default function RoomResults({ rooms }: { rooms: RoomData[] }) {
    const [visibleCount, setVisibleCount] = useState(ROOMS_PER_PAGE)
    const [showMap, setShowMap] = useState(false)

    const visibleRooms = rooms.slice(0, visibleCount)
    const hasMore = visibleCount < rooms.length

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                <div>
                    <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">
                        {rooms.length} {rooms.length === 1 ? 'Room' : 'Rooms'} Found
                    </h2>
                    {rooms.length > ROOMS_PER_PAGE && (
                        <span className="text-sm text-[var(--text-secondary)] tabular-nums">
                            Showing {Math.min(visibleCount, rooms.length)} of {rooms.length}
                        </span>
                    )}
                </div>
            </div>

            {showMap ? (
                <div className="fixed inset-0 top-16 z-40 bg-[var(--bg-canvas)]">
                    <InnerMap 
                        rooms={rooms}
                        interactive={true}
                        zoom={12}
                    />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-4">
                    {visibleRooms.map((room) => (
                        <RoomCard
                            key={room.id}
                            id={room.id}
                            title={room.title}
                            type={room.type}
                            location={room.location}
                            price={room.price}
                            rating={room.rating}
                            imageUrl={room.imageUrl}
                            images={room.images}
                            amenities={room.amenities}
                            initialIsSaved={room.initialIsSaved}
                            distance_km={room.distance_km}
                        />
                    ))}
                </div>
            )}

            {/* View More Button */}
            {hasMore && !showMap && (
                <div className="text-center mt-10">
                    <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + ROOMS_PER_PAGE)}
                        className="bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-medium tracking-[-0.01em] py-3.5 px-9 rounded-full transition-all shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] active:scale-[0.98]"
                    >
                        View More Rooms
                    </button>
                    <p className="text-sm text-[var(--text-secondary)] mt-3 tabular-nums">
                        {rooms.length - visibleCount} more {rooms.length - visibleCount === 1 ? 'room' : 'rooms'} available
                    </p>
                </div>
            )}

            {/* Floating Map Toggle */}
            <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-50">
                <button
                    type="button"
                    onClick={() => setShowMap(!showMap)}
                    className="bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] px-6 py-3 rounded-full font-medium tracking-[-0.01em] shadow-[var(--shadow-glass)] flex items-center gap-2 hover:scale-105 transition-all text-sm border border-[var(--border-glass)] backdrop-blur-xl"
                >
                    {showMap ? (
                        <><i className="fa-solid fa-list text-sm" /> Show List</>
                    ) : (
                        <><i className="fa-solid fa-map text-sm" /> Show Map</>
                    )}
                </button>
            </div>
        </div>
    )
}
