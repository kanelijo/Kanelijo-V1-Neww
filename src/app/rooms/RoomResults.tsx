'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import RoomCard from '@/components/rooms/RoomCard'
import { Map, List } from 'lucide-react'

// Dynamically import the map — Leaflet is huge (~400KB) and should only load
// when the user actually switches to Map view. This is the main TBT fix.
const RoomMap = dynamic(() => import('@/components/maps/RoomMap'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full bg-gray-100 flex items-center justify-center rounded-2xl">
            <div className="flex flex-col items-center gap-3 text-gray-400">
                <div className="w-10 h-10 border-4 border-gray-200 border-t-[#E83A30] rounded-full animate-spin" />
                <span className="text-sm font-medium">Loading map…</span>
            </div>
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
}

const ROOMS_PER_PAGE = 10

export default function RoomResults({ rooms }: { rooms: RoomData[] }) {
    const [visibleCount, setVisibleCount] = useState(ROOMS_PER_PAGE)
    const [viewMode, setViewMode] = useState<'list' | 'map'>('list')

    const visibleRooms = rooms.slice(0, visibleCount)
    const hasMore = visibleCount < rooms.length

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                        {rooms.length} {rooms.length === 1 ? 'Room' : 'Rooms'} Found
                    </h2>
                    {rooms.length > ROOMS_PER_PAGE && viewMode === 'list' && (
                        <span className="text-sm text-gray-500">
                            Showing {Math.min(visibleCount, rooms.length)} of {rooms.length}
                        </span>
                    )}
                </div>

                {/* View Toggle */}
                <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <button
                        onClick={() => setViewMode('list')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === 'list' ? 'bg-gray-900 text-white shadow-md' : 'text-gray-500 hover:text-gray-900'}`}
                    >
                        <List className="w-4 h-4" /> List
                    </button>
                    <button
                        onClick={() => setViewMode('map')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === 'map' ? 'bg-[#E83A30] text-white shadow-md' : 'text-gray-500 hover:text-[#E83A30]'}`}
                    >
                        <Map className="w-4 h-4" /> Map
                    </button>
                </div>
            </div>

            {viewMode === 'map' ? (
                <div className="w-full h-[600px] rounded-2xl overflow-hidden shadow-lg border border-gray-200">
                    <RoomMap rooms={rooms} />
                </div>
            ) : (
                <>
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
                    />
                ))}
            </div>

            {/* View More Button */}
            {hasMore && (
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
                </>
            )}
        </div>
    )
}
