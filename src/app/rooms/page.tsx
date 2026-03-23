

import { Suspense } from 'react'
import { Metadata } from 'next'
import { createClient } from '@/utils/supabase/server'
import SearchFilters from './SearchFilters'
import RoomResults from './RoomResults'
import { Frown } from 'lucide-react'

export const metadata: Metadata = {
    title: 'Find Premium Rooms & PGs | Kanelijo Sehore',
    description: 'Search through verified rooms, PGs, and flats tailored for students and professionals in Sehore.',
    openGraph: {
        title: 'Find your perfect student room on Kanelijo',
        description: 'Discover Sehore’s best rooms, tiffins, libraries, and student gigs in one place.',
        images: ['https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'],
    }
}

export default async function RoomsPage({
    searchParams,
}: {
    searchParams: { [key: string]: string | string[] | undefined }
}) {
    const supabase = createClient()

    // 1. Build the base query
    let query = supabase.from('rooms_with_ratings').select('*').order('created_at', { ascending: false })

    // 2. Apply Filters from URL Search Params
    const q = searchParams.q as string
    const type = searchParams.type as string
    const tenant = searchParams.tenant as string
    const priceStr = searchParams.price as string

    if (q) {
        query = query.or(`title.ilike.%${q}%,address.ilike.%${q}%,landmark.ilike.%${q}%`)
    }

    if (type) {
        query = query.eq('room_type', type)
    }

    if (tenant) {
        query = query.eq('tenant_type', tenant)
    }

    if (priceStr && priceStr !== '15000') {
        const maxPrice = parseInt(priceStr, 10)
        query = query.lte('rent_monthly', maxPrice)
    }

    // 3. Execute the query
    const { data: rooms, error } = await query

    if (error) {
        console.error("Error fetching rooms:", error)
    }

    // 4. Determine which rooms are already saved by the user
    const { data: { user } } = await supabase.auth.getUser()

    let savedRoomIds = new Set<string>()
    if (user && rooms) {
        const { data: savedRoomsData } = await supabase
            .from('saved_rooms')
            .select('room_id')
            .eq('user_id', user.id)
            .in('room_id', rooms.map(r => r.id))

        if (savedRoomsData) {
            savedRoomIds = new Set(savedRoomsData.map(sr => sr.room_id))
        }
    }

    // 5. Format rooms data for the client component
    const formattedRooms = rooms?.map(room => ({
        id: room.id,
        title: room.title,
        type: room.room_type,
        location: room.landmark ? `${room.landmark}, ${room.address}` : room.address,
        price: room.rent_monthly,
        rent_monthly: room.rent_monthly,
        rating: typeof room.average_rating === 'number' ? Number((room.average_rating || 0).toFixed(1)) : 0,
        imageUrl: room.images && room.images.length > 0 ? room.images[0] : "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=2070&auto=format&fit=crop",
        images: room.images || [],
        amenities: room.amenities || [],
        initialIsSaved: savedRoomIds.has(room.id),
        latitude: room.latitude || null,
        longitude: room.longitude || null,
    })) || []

    return (
        <div className="bg-gray-50 min-h-screen pb-24">

            {/* Header Area */}
            <div className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] pt-28 pb-14 px-4">
                <div className="max-w-7xl mx-auto text-center">
                    <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight">
                        Find Your Perfect Room
                    </h1>
                    <p className="text-white/80 text-lg md:text-xl max-w-2xl mx-auto">
                        Search through verified rooms, PGs, and flats tailored for students and professionals.
                    </p>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-[-30px]">
                <div className="flex flex-col lg:flex-row gap-8 items-start">

                    {/* Left Sidebar: Filters — wrapped in Suspense to prevent CLS from useSearchParams */}
                    <aside className="w-full lg:w-80 flex-shrink-0 z-10">
                        <Suspense fallback={
                            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 w-full lg:w-80 h-96 animate-pulse">
                                <div className="h-6 w-24 bg-gray-200 rounded mb-6" />
                                <div className="space-y-4">
                                    {[...Array(4)].map((_, i) => <div key={i} className="h-10 bg-gray-100 rounded-xl" />)}
                                </div>
                            </div>
                        }>
                            <SearchFilters />
                        </Suspense>
                    </aside>

                    {/* Right Side: Results */}
                    <main className="flex-1 w-full pt-8 lg:pt-0">
                        {!formattedRooms || formattedRooms.length === 0 ? (
                            <div className="bg-white rounded-2xl p-12 text-center shadow-md flex flex-col items-center justify-center min-h-[400px]">
                                <Frown className="w-16 h-16 text-gray-300 mb-4" />
                                <h3 className="text-xl font-bold text-gray-900 mb-2">No matching rooms found</h3>
                                <p className="text-gray-500 max-w-md mx-auto">
                                    We couldn't find any properties matching your filters. Try adjusting your budget, changing the room type, or clearing the search.
                                </p>
                            </div>
                        ) : (
                            <RoomResults rooms={formattedRooms} />
                        )}
                    </main>

                </div>
            </div>

        </div>
    )
}
