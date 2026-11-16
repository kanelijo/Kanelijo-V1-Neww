import { Suspense } from 'react'
import { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import SearchFilters from './SearchFilters'
import RoomResults from './RoomResults'
import KanelijoPicksCarousel from '@/components/rooms/KanelijoPicksCarousel'
import Image from 'next/image'
import { MapPin } from 'lucide-react'

// searchParams makes this page dynamic — revalidate alone won't cache.
// unstable_cache caches Supabase query results for 60s across ALL requests
// with the same params, eliminating repeated DB round-trips.

function getPublicSupabase() {
    return createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { auth: { persistSession: false } }
    )
}

// Cache the featured rooms separately — they never change per-request
const getCachedFeaturedRooms = unstable_cache(
    async () => {
        const supabase = getPublicSupabase()
        // Query rooms table for is_featured IDs first (since rooms_with_ratings view lacks is_featured)
        const { data: feat, error: featErr } = await supabase
            .from('rooms')
            .select('id')
            .eq('is_featured', true)
            .order('created_at', { ascending: false })
            .limit(10)

        if (featErr) {
            console.warn('[getCachedFeaturedRooms] featErr:', featErr)
            return []
        }

        const ids = (feat || []).map((r: any) => r.id)
        if (ids.length === 0) return []

        const { data, error } = await supabase
            .from('rooms_with_ratings')
            .select('id, title, landmark, address, rent_monthly, room_type, images, average_rating')
            .in('id', ids)

        if (error) {
            console.warn('[getCachedFeaturedRooms] viewErr:', error)
            return []
        }
        return data || []
    },
    ['rooms-featured'],
    { revalidate: 120, tags: ['rooms-featured'] }
)

// Cache the main room listing per unique filter combination
const getCachedRooms = unstable_cache(
    async (q: string, type: string, tenant: string, maxPrice: number | null, area: string, city: string) => {
        const supabase = getPublicSupabase()

        const run = async () => {
            let query = supabase
                .from('rooms_with_ratings')
                .select('id, title, room_type, landmark, address, rent_monthly, average_rating, images, amenities, latitude, longitude')
                .order('created_at', { ascending: false })
                .limit(60)
            if (q) query = query.or(`title.ilike.%${q}%,address.ilike.%${q}%,landmark.ilike.%${q}%`)
            if (type) query = query.eq('room_type', type)
            if (tenant) query = query.in('tenant_type', [tenant, 'Anyone (Co-ed)'])
            if (maxPrice) query = query.lte('rent_monthly', maxPrice)
            if (area) query = query.eq('landmark', area)
            if (city) query = query.ilike('address', `%${city}%`)
            const { data, error } = await query
            if (error) throw error
            return data || []
        }

        try {
            return await run()
        } catch {
            return await run() // retry once on transient network/socket disconnect
        }
    },
    ['rooms-list'],
    { revalidate: 60, tags: ['rooms'] }
)

export async function generateMetadata({ searchParams }: { searchParams: { city?: string } }): Promise<Metadata> {
    const city = searchParams.city || ''
    return {
        title: city ? `Rooms for Rent in ${city} — PGs, Hostels & Flats | Kanelijo` : `Rooms for Rent — PGs, Hostels & Flats | Kanelijo`,
        description: city ? `Search through verified rooms, PGs, hostels, and flats in ${city}. Zero brokerage, direct owner contact on Kanelijo.` : `Search through verified rooms, PGs, hostels, and flats across India. Zero brokerage, direct owner contact on Kanelijo.`,
        keywords: city ? [`rooms in ${city.toLowerCase()}`, `pg in ${city.toLowerCase()}`, `hostel ${city.toLowerCase()}`, `rooms for rent ${city.toLowerCase()}`, `rooms near me`, 'kanelijo rooms', 'zero brokerage rooms', 'verified rooms'] : ['rooms for rent', 'pg near me', 'hostel near me', 'rooms near me', 'kanelijo rooms', 'zero brokerage rooms', 'verified rooms'],
        alternates: { canonical: `https://www.kanelijo.com/rooms${searchParams.city ? `?city=${encodeURIComponent(city)}` : ''}` },
        openGraph: {
            title: city ? `Best Rooms & PGs in ${city} | Kanelijo` : `Best Rooms & PGs in India | Kanelijo`,
            description: city ? `Discover ${city}'s best verified rooms, PGs, hostels & flats. Zero brokerage, direct owner contact.` : `Discover India's best verified rooms, PGs, hostels & flats. Zero brokerage, direct owner contact.`,
            images: ['https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'],
        }
    }
}

export default async function RoomsPage({
    searchParams,
}: {
    searchParams: { [key: string]: string | string[] | undefined }
}) {
    const q = (searchParams.q as string) || ''
    const type = (searchParams.type as string) || ''
    const tenant = (searchParams.tenant as string) || ''
    const priceStr = searchParams.price as string
    const area = (searchParams.area as string) || ''
    const city = (searchParams.city as string) || ''
    const maxPrice = (priceStr && priceStr !== '15000') ? parseInt(priceStr, 10) : null

    // Both queries run from cache — only the FIRST request per unique param
    // combination hits Supabase. All subsequent requests are instant.
    const [rooms, featuredRoomsRaw] = await Promise.all([
        getCachedRooms(q, type, tenant, maxPrice, area, city).catch(() => []),
        getCachedFeaturedRooms().catch(() => []),
    ])

    const formattedRooms = rooms.map((room: any) => ({
        id: room.id,
        title: room.title,
        type: room.room_type,
        location: room.landmark ? `${room.landmark}, ${room.address}` : room.address,
        price: room.rent_monthly,
        rent_monthly: room.rent_monthly,
        rating: typeof room.average_rating === 'number' ? Number((room.average_rating || 0).toFixed(1)) : 0,
        imageUrl: room.images && room.images.length > 0 ? room.images[0] : '/images/default_room.png',
        images: (room.images || []).slice(0, 3),
        amenities: room.amenities || [],
        initialIsSaved: false,
        latitude: room.latitude || null,
        longitude: room.longitude || null,
        distance_km: room.distance_km || null,
        relevance_score: room.relevance_score || null,
    }))

    const featuredRooms = featuredRoomsRaw.map((room: any) => ({
        id: room.id,
        title: room.title,
        location: room.landmark ? `${room.landmark}, ${room.address}` : room.address,
        price: room.rent_monthly,
        type: room.room_type,
        imageUrl: room.images && room.images.length > 0 ? room.images[0] : '/images/default_room.png',
        rating: typeof room.average_rating === 'number' ? Number((room.average_rating || 0).toFixed(1)) : 0,
    }))

    const searchContext: any = null

    const itemListJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: `Rooms for Rent${city ? ` in ${city}` : ' in India'}`,
        description: `Verified rooms, PGs, hostels and flats available${city ? ` in ${city}` : ' across India'} on Kanelijo`,
        numberOfItems: formattedRooms.length,
        itemListElement: formattedRooms.slice(0, 20).map((room, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `https://kanelijo.com/rooms/${room.id}`,
            name: room.title,
            image: room.imageUrl,
        })),
    }

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#1A1A1A] pb-24 selection:bg-[#E86043] selection:text-white">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />

            {/* Editorial Header */}
            <div className="border-b border-stone-200/80 bg-[#FAF9F6] pt-4 pb-7 sm:pt-6 sm:pb-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <p className="text-xs font-black tracking-widest uppercase text-stone-500 mb-3">
                        VERIFIED STUDENT ACCOMMODATIONS
                    </p>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif tracking-tight text-[#111111] leading-tight font-normal mb-3">
                        Find your perfect room.
                    </h1>
                    <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-2xl font-normal">
                        Verified student rooms, PGs, and shared flats directly from owners across India. Zero brokerage, 100% genuine.
                    </p>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
                <div className="flex flex-col lg:flex-row gap-8 items-start">

                    {/* Left Sidebar: Filters */}
                    <aside className="w-full lg:w-80 flex-shrink-0 z-10">
                        <Suspense fallback={
                            <div className="bg-white border border-stone-200/80 rounded-3xl w-full lg:w-80 h-96 animate-pulse p-6 shadow-xs">
                                <div className="h-5 w-24 bg-stone-100 rounded mb-6" />
                                <div className="space-y-3">
                                    {[...Array(4)].map((_, i) => <div key={i} className="h-10 bg-stone-100 rounded-2xl" />)}
                                </div>
                            </div>
                        }>
                            <SearchFilters />
                        </Suspense>
                    </aside>

                    {/* Right Side: Results */}
                    <main className="flex-1 w-full pt-4 lg:pt-0">
                        {searchContext && (
                            <div className="mb-6 flex items-center gap-2 bg-[#FDECE7] border border-[#E05A38]/30 rounded-2xl px-4 py-3">
                                <MapPin className="w-4 h-4 text-[#D95338] flex-shrink-0" />
                                <p className="text-xs sm:text-sm font-bold text-stone-800">
                                    Showing rooms near <span className="text-[#D95338]">{searchContext.landmark}</span>
                                    <span className="text-stone-500 font-medium ml-1">· sorted by distance</span>
                                </p>
                            </div>
                        )}

                        {featuredRooms.length > 0 && (
                            <div className="mb-8">
                                <KanelijoPicksCarousel rooms={featuredRooms} />
                            </div>
                        )}

                        {formattedRooms.length === 0 ? (
                            <div className="bg-white rounded-[32px] overflow-hidden border border-stone-200/80 shadow-xs">
                                <div className="relative w-full h-52">
                                    <Image
                                        src="/dashboard-empty.webp"
                                        alt="No rooms found"
                                        fill
                                        className="object-cover object-center"
                                        sizes="(max-width: 768px) 100vw, 800px"
                                    />
                                </div>
                                <div className="p-8 text-center">
                                    <h3 className="text-xl font-serif text-[#111111] mb-2 font-normal">
                                        No matching rooms found
                                    </h3>
                                    <p className="text-stone-500 text-sm max-w-md mx-auto">
                                        We couldn&apos;t find any properties matching your current filters. Try adjusting your budget, changing the room type, or resetting filters.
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
