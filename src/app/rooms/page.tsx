

import { Suspense } from 'react'
import { Metadata } from 'next'
import { createClient } from '@/utils/supabase/server'
import SearchFilters from './SearchFilters'
import RoomResults from './RoomResults'
import Image from 'next/image'
import { MapPin } from 'lucide-react'

// Cache this page at the edge and revalidate every 60 seconds for extreme performance
export const revalidate = 60

export async function generateMetadata({ searchParams }: { searchParams: { city?: string } }): Promise<Metadata> {
    const city = searchParams.city || 'Sehore'
    return {
        title: `Rooms for Rent in ${city} — PGs, Hostels & Flats | Kanelijo`,
        description: `Search through verified rooms, PGs, hostels, and flats in ${city}, Madhya Pradesh. Zero brokerage, direct owner contact. Find boys hostels, girls PGs, single rooms, and 1BHK flats near you on Kanelijo.`,
        keywords: [`rooms in ${city.toLowerCase()}`, `pg in ${city.toLowerCase()}`, `hostel ${city.toLowerCase()}`, `rooms for rent ${city.toLowerCase()}`, `rooms near me ${city.toLowerCase()}`, `boys hostel ${city.toLowerCase()}`, `girls pg ${city.toLowerCase()}`, `single room ${city.toLowerCase()}`, `flat for rent ${city.toLowerCase()}`, 'kanelijo rooms', 'zero brokerage rooms', 'verified rooms'],
        alternates: { canonical: `https://kanelijo.com/rooms${searchParams.city ? `?city=${city}` : ''}` },
        openGraph: {
            title: `Best Rooms & PGs in ${city} | Kanelijo`,
            description: `Discover ${city}'s best verified rooms, PGs, hostels & flats. Zero brokerage, direct owner contact.`,
            images: ['https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'],
        }
    }
}

export default async function RoomsPage({
    searchParams,
}: {
    searchParams: { [key: string]: string | string[] | undefined }
}) {
    const supabase = createClient()

    // Extract search params
    const q = searchParams.q as string
    const type = searchParams.type as string
    const tenant = searchParams.tenant as string
    const priceStr = searchParams.price as string
    const area = searchParams.area as string
    const city = searchParams.city as string

    // ============================================================
    // SMART SEARCH: Detect "near X" queries and resolve to geo-coordinates
    // ============================================================
    let searchText = q || null
    let nearLat: number | null = null
    let nearLng: number | null = null
    let resolvedLandmark: string | null = null

    if (q) {
        // Check for "near X" pattern
        const nearMatch = q.match(/^(?:near|around|close\s+to|nearby)\s+(.+)$/i)
        const searchTerm = nearMatch ? nearMatch[1].trim() : q

        // Try to resolve against local landmarks table (fast, no API call)
        try {
            const { data: landmark } = await supabase
                .rpc('find_landmark', { search_text: searchTerm })

            if (landmark && landmark.length > 0) {
                nearLat = landmark[0].landmark_lat
                nearLng = landmark[0].landmark_lng
                resolvedLandmark = landmark[0].landmark_name
                // For "near" queries, don't text-filter — just geo-sort
                if (nearMatch) searchText = null
            }
        } catch (e) {
            // find_landmark RPC not available yet — fallback to basic search
        }

        // If no local landmark found AND it's a "near" query, try Mapbox geocoding
        if (!nearLat && nearMatch) {
            try {
                const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
                if (mapboxToken) {
                    const geoRes = await fetch(
                        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchTerm)}.json?country=IN&proximity=77.0849,23.2599&language=en&limit=1&access_token=${mapboxToken}`
                    )
                    const geoData = await geoRes.json()
                    if (geoData.features?.[0]) {
                        const [lng, lat] = geoData.features[0].center
                        nearLat = lat
                        nearLng = lng
                        resolvedLandmark = geoData.features[0].text
                        searchText = null // geo-sort only
                    }
                }
            } catch (e) {
                // Mapbox unavailable — fallback to text search
                searchText = searchTerm
            }
        }
    }

    // ============================================================
    // EXECUTE: Use smart search RPC if available, else fallback to basic query
    // ============================================================
    const maxPrice = (priceStr && priceStr !== '15000') ? parseInt(priceStr, 10) : null
    let rooms: any[] | null = null
    let error: any = null
    let usedSmartSearch = false

    // Try smart search RPC first
    try {
        const { data, error: rpcError } = await supabase.rpc('search_rooms_smart', {
            search_text: searchText,
            near_lat: nearLat,
            near_lng: nearLng,
            filter_type: type || null,
            filter_tenant: tenant || null,
            max_budget: maxPrice,
            filter_area: area || null,
            filter_city: city || null,
            result_limit: 50,
        })

        if (!rpcError && data) {
            rooms = data
            usedSmartSearch = true
        } else {
            throw rpcError || new Error('RPC returned no data')
        }
    } catch (e) {
        // Fallback: basic query (works even before SQL migration is run)
        let query = supabase.from('rooms_with_ratings').select('*').order('created_at', { ascending: false })
        if (q) query = query.or(`title.ilike.%${q}%,address.ilike.%${q}%,landmark.ilike.%${q}%`)
        if (type) query = query.eq('room_type', type)
        if (tenant) query = query.eq('tenant_type', tenant)
        if (maxPrice) query = query.lte('rent_monthly', maxPrice)
        if (area) query = query.eq('landmark', area)
        if (city) query = query.ilike('address', `%${city}%`)
        const result = await query
        rooms = result.data
        error = result.error
    }

    if (error) {
        console.error("Error fetching rooms:", error)
    }

    // Determine which rooms are already saved by the user
    const { data: { user } } = await supabase.auth.getUser()

    let savedRoomIds = new Set<string>()
    if (user && rooms) {
        const { data: savedRoomsData } = await supabase
            .from('saved_rooms')
            .select('room_id')
            .eq('user_id', user.id)
            .in('room_id', rooms.map((r: any) => r.id))

        if (savedRoomsData) {
            savedRoomIds = new Set(savedRoomsData.map((sr: any) => sr.room_id))
        }
    }

    // Format rooms data for the client component
    const formattedRooms = rooms?.map((room: any) => ({
        id: room.id,
        title: room.title,
        type: room.room_type,
        location: room.landmark ? `${room.landmark}, ${room.address}` : room.address,
        price: room.rent_monthly,
        rent_monthly: room.rent_monthly,
        rating: typeof room.average_rating === 'number' ? Number((room.average_rating || 0).toFixed(1)) : 0,
        imageUrl: room.images && room.images.length > 0 ? room.images[0] : "/images/default_room.png",
        images: room.images || [],
        amenities: room.amenities || [],
        initialIsSaved: savedRoomIds.has(room.id),
        latitude: room.latitude || null,
        longitude: room.longitude || null,
        distance_km: room.distance_km || null,
        relevance_score: room.relevance_score || null,
    })) || []

    // Smart search context for the UI
    const searchContext = resolvedLandmark ? {
        landmark: resolvedLandmark,
        isGeoSearch: true,
    } : null
    // Build ItemList JSON-LD for Google to index all room deep links
    const itemListJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: `Rooms for Rent in ${city || 'Sehore'}`,
        description: `Verified rooms, PGs, hostels and flats available in ${city || 'Sehore'}, Madhya Pradesh on Kanelijo`,
        numberOfItems: formattedRooms.length,
        itemListElement: formattedRooms.slice(0, 20).map((room, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `https://kanelijo.com/rooms/${room.id}`,
            name: room.title,
            image: room.imageUrl,
        })),
    };

    return (
        <div className="min-h-screen bg-white pb-24">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />

            {/* Hero Banner — instant CSS gradient */}
            <div className="w-full border-b border-gray-200 mb-8">
                <div className="relative w-full h-48 md:h-64 bg-gradient-to-br from-[#E83A30] via-[#d04535] to-[#F0994E] overflow-hidden">
                    {/* Decorative shapes */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
                    <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-white/5 rounded-full translate-y-1/2" />
                    <div className="absolute top-1/2 right-1/4 w-20 h-20 bg-white/10 rounded-full" />
                    {/* Bottom fade */}
                    <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent" />
                    {/* Heading */}
                    <div className="absolute inset-0 flex flex-col justify-end px-4 sm:px-6 lg:px-8 pb-8 max-w-7xl mx-auto">
                        <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2 drop-shadow-sm">
                            Find Your Perfect Room
                        </h1>
                        <p className="text-white/90 text-lg max-w-xl font-medium drop-shadow-sm">
                            Verified rooms, PGs, and flats tailored for students in Sehore.
                        </p>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                <div className="flex flex-col lg:flex-row gap-8 items-start">

                    {/* Left Sidebar: Filters — wrapped in Suspense to prevent CLS from useSearchParams */}
                    <aside className="w-full lg:w-80 flex-shrink-0 z-10">
                        <Suspense fallback={
                            <div className="bg-white border border-gray-200 rounded-xl w-full lg:w-80 h-96 animate-pulse p-6">
                                <div className="h-5 w-24 bg-gray-100 rounded mb-6" />
                                <div className="space-y-3">
                                    {[...Array(4)].map((_, i) => <div key={i} className="h-10 bg-gray-100 rounded-lg" />)}
                                </div>
                            </div>
                        }>
                            <SearchFilters />
                        </Suspense>
                    </aside>

                    {/* Right Side: Results */}
                    <main className="flex-1 w-full pt-8 lg:pt-0">
                        {/* Smart Search Context Banner */}
                        {searchContext && (
                            <div className="mb-4 flex items-center gap-2 bg-[#E83A30]/5 border border-[#E83A30]/20 rounded-xl px-4 py-3">
                                <MapPin className="w-4 h-4 text-[#E83A30] flex-shrink-0" />
                                <p className="text-sm font-bold text-gray-800">
                                    Showing rooms near <span className="text-[#E83A30]">{searchContext.landmark}</span>
                                    <span className="text-gray-400 font-medium ml-1">· sorted by distance</span>
                                </p>
                            </div>
                        )}

                        {!formattedRooms || formattedRooms.length === 0 ? (
                            <div className="bg-white rounded-xl overflow-hidden border border-gray-200">
                                {/* Illustration — fully visible */}
                                <div className="relative w-full h-52">
                                    <Image
                                        src="/dashboard-empty.webp"
                                        alt="No rooms found"
                                        fill
                                        className="object-cover object-center"
                                        sizes="(max-width: 768px) 100vw, 800px"
                                    />
                                </div>
                                {/* Text below — fully visible on white */}
                                <div className="p-8 text-center">
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">No matching rooms found</h3>
                                    <p className="text-gray-500 max-w-md mx-auto">
                                        We couldn&apos;t find any properties matching your filters. Try adjusting your budget, changing the room type, or clearing the search.
                                    </p>
                                </div>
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
