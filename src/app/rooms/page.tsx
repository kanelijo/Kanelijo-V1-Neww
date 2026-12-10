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
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-24">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />

            {/* Editorial Header */}
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-8 pb-7 sm:pt-10 sm:pb-9">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <p className="text-[11px] font-semibold tracking-wider uppercase text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                        Student Stays
                    </p>
                    <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] leading-tight mb-2.5">
                        Find your <span className="text-[#B24B2B] dark:text-[#E07A5B]">room.</span>
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                        Verified student rooms, PGs, and shared flats directly from owners. Zero brokerage.
                    </p>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 sm:mt-10">
                <div className="flex flex-col lg:flex-row gap-8 items-start">

                    {/* Left Sidebar: Filters */}
                    <aside className="w-full lg:w-80 flex-shrink-0 z-10">
                        <Suspense fallback={
                            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl w-full lg:w-80 h-96 animate-pulse p-6 shadow-[var(--shadow-bento)]">
                                <div className="h-5 w-24 bg-[var(--border-subtle)] rounded mb-6" />
                                <div className="space-y-3">
                                    {[...Array(4)].map((_, i) => <div key={i} className="h-10 bg-[var(--border-subtle)] rounded-xl" />)}
                                </div>
                            </div>
                        }>
                            <SearchFilters />
                        </Suspense>
                    </aside>

                    {/* Right Side: Results */}
                    <main className="flex-1 w-full pt-2 lg:pt-0">
                        {searchContext && (
                            <div className="mb-6 flex items-center gap-2.5 bg-[#FBF6EA] dark:bg-[#221F18] border border-[#DFC68E]/60 dark:border-[#9A6B16]/40 rounded-xl px-4 py-3">
                                <MapPin className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B] flex-shrink-0" />
                                <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                                    Showing rooms near <span className="text-[#B24B2B] dark:text-[#E07A5B]">{searchContext.landmark}</span>
                                    <span className="text-[var(--text-secondary)] font-medium ml-1">· sorted by distance</span>
                                </p>
                            </div>
                        )}

                        {featuredRooms.length > 0 && (
                            <div className="mb-8">
                                <KanelijoPicksCarousel rooms={featuredRooms} />
                            </div>
                        )}

                        {formattedRooms.length === 0 ? (
                            <div className="bg-[var(--bg-surface)] rounded-2xl overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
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
                                    <h3 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">
                                        No matching rooms
                                    </h3>
                                    <p className="text-[var(--text-secondary)] text-sm max-w-md mx-auto">
                                        Try raising your budget, switching room types, or clearing a few filters.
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
