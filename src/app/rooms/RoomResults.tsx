'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import RoomCard from '@/components/rooms/RoomCard'
// Icons replaced with Font Awesome

const InnerMap = dynamic(() => import('@/components/maps/InnerMap'), {
    ssr: false,
    loading: () => (
        <div className="h-full w-full flex items-center justify-center bg-gray-50 text-gray-500 font-bold">
            <div className="w-8 h-8 rounded-full border-4 border-[#E83A30] border-t-transparent animate-spin mr-3"></div>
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
                    <h2 className="text-2xl font-bold text-gray-900">
                        {rooms.length} {rooms.length === 1 ? 'Room' : 'Rooms'} Found
                    </h2>
                    {rooms.length > ROOMS_PER_PAGE && (
                        <span className="text-sm text-gray-500">
                            Showing {Math.min(visibleCount, rooms.length)} of {rooms.length}
                        </span>
                    )}
                </div>
            </div>

            {showMap ? (
                <div className="fixed inset-0 top-[80px] z-40 bg-white">
                    <InnerMap 
                        rooms={rooms}
                        interactive={true}
                        zoom={12}
                    />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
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
                        onClick={() => setVisibleCount((prev) => prev + ROOMS_PER_PAGE)}
                        className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-90 text-white font-bold py-4 px-10 rounded-2xl transition-all shadow-lg shadow-[#E83A30]/20 active:scale-95"
                    >
                        View More Rooms
                    </button>
                    <p className="text-sm text-gray-400 mt-3">
                        {rooms.length - visibleCount} more {rooms.length - visibleCount === 1 ? 'room' : 'rooms'} available
                    </p>
                </div>
            )}

            {/* Floating Map Toggle */}
            <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50">
                <button
                    onClick={() => setShowMap(!showMap)}
                    className="bg-gray-900 hover:bg-black text-white px-6 py-3.5 rounded-full font-bold shadow-2xl flex items-center gap-2 hover:scale-105 transition-all text-sm shadow-gray-900/30 border border-gray-700 backdrop-blur-sm"
                >
                    {showMap ? (
                        <><i className="fa-solid fa-list text-base" /> Show List</>
                    ) : (
                        <><i className="fa-solid fa-map text-base" /> Show Map</>
                    )}
                </button>
            </div>
        </div>
    )
}
