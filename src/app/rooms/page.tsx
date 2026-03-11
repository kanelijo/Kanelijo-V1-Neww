import { createClient } from '@/utils/supabase/server'
import RoomCard from '@/components/rooms/RoomCard'
import SearchFilters from './SearchFilters'
import { Frown } from 'lucide-react'

// Next.js App Router exposes searchParams to Server Components
export default async function RoomsPage({
    searchParams,
}: {
    searchParams: { [key: string]: string | string[] | undefined }
}) {
    const supabase = createClient()

    // 1. Build the base query
    let query = supabase.from('rooms').select('*').order('created_at', { ascending: false })

    // 2. Apply Filters from URL Search Params
    const q = searchParams.q as string
    const type = searchParams.type as string
    const tenant = searchParams.tenant as string
    const priceStr = searchParams.price as string

    if (q) {
        // Search by title, address, or landmark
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

    return (
        <div className="bg-gray-50 min-h-screen pb-24">

            {/* Header Area */}
            <div className="bg-blue-600 pt-32 pb-16 px-4">
                <div className="max-w-7xl mx-auto text-center">
                    <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight">
                        Find Your Perfect Room
                    </h1>
                    <p className="text-blue-100 text-lg md:text-xl max-w-2xl mx-auto">
                        Search through hundreds of verified rooms, PGs, and flats tailored for students and professionals.
                    </p>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-[-30px]">
                <div className="flex flex-col lg:flex-row gap-8 items-start">

                    {/* Left Sidebar: Filters (Fixed on Desktop, Stacked on Mobile) */}
                    <aside className="w-full lg:w-80 flex-shrink-0 z-10">
                        <SearchFilters />
                    </aside>

                    {/* Right Side: Results Grid */}
                    <main className="flex-1 w-full pt-8 lg:pt-0">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">
                                {rooms && rooms.length > 0 ? `${rooms.length} Rooms Found` : 'Room Results'}
                            </h2>
                        </div>

                        {/* Loading State / Empty State / Results */}
                        {!rooms || rooms.length === 0 ? (
                            <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 flex flex-col items-center justify-center min-h-[400px]">
                                <Frown className="w-16 h-16 text-gray-300 mb-4" />
                                <h3 className="text-xl font-bold text-gray-900 mb-2">No matching rooms found</h3>
                                <p className="text-gray-500 max-w-md mx-auto">
                                    We couldn't find any properties matching your current filters. Try adjusting your budget, changing the room type, or clearing the search box.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {rooms.map((room) => (
                                    <RoomCard
                                        key={room.id}
                                        id={room.id}
                                        title={room.title}
                                        type={room.room_type}
                                        location={room.landmark ? `${room.landmark}, ${room.address}` : room.address}
                                        price={room.rent_monthly}
                                        rating={5.0} // Placeholder until review system is built
                                        beds={room.room_type === 'Single Room' ? 1 : 2} // Placeholder logic
                                        baths={1} // Placeholder
                                        imageUrl={room.images && room.images.length > 0 ? room.images[0] : "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=2070&auto=format&fit=crop"}
                                        initialIsSaved={savedRoomIds.has(room.id)}
                                    />
                                ))}
                            </div>
                        )}
                    </main>

                </div>
            </div>

        </div>
    )
}
