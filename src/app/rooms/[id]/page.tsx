import { createClient } from '@/utils/supabase/server'
import { createClient as createPublicClient } from '@supabase/supabase-js'
import { unstable_cache } from 'next/cache'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { cache } from 'react'
import { getOgImageUrl } from '@/lib/cloudinary-url'
// Icons powered by Font Awesome Kit

export const revalidate = 60

function getPublicSupabase() {
    return createPublicClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
}

// Cached public room fetch (bypasses cookie/dynamic penalty, shared by generateMetadata & page)
const getCachedRoomData = (id: string) =>
    unstable_cache(
        async () => {
            const pub = getPublicSupabase()
            const [roomRes, ratingsRes] = await Promise.all([
                pub
                    .from('rooms')
                    .select('id, owner_id, title, description, rules, room_type, tenant_type, rent_monthly, security_deposit, address, landmark, latitude, longitude, amenities, images, nearby_places, status, profiles(full_name, phone, profile_image)')
                    .eq('id', id)
                    .single(),
                pub
                    .from('room_ratings')
                    .select('rating, user_id')
                    .eq('room_id', id),
            ])
            return {
                room: roomRes.data,
                error: roomRes.error ? roomRes.error.message : null,
                ratingsData: ratingsRes.data || [],
            }
        },
        ['room-detail-v1', id],
        { revalidate: 60, tags: [`room-${id}`] }
    )()

// Memoized per-request wrapper shared by generateMetadata and RoomDetailsPage
const getRoomBundle = cache(async (id: string) => {
    try {
        return await getCachedRoomData(id)
    } catch {
        const supabase = createClient()
        const [roomRes, ratingsRes] = await Promise.all([
            supabase
                .from('rooms')
                .select('id, owner_id, title, description, rules, room_type, tenant_type, rent_monthly, security_deposit, address, landmark, latitude, longitude, amenities, images, nearby_places, status, profiles(full_name, phone, profile_image)')
                .eq('id', id)
                .single(),
            supabase
                .from('room_ratings')
                .select('rating, user_id')
                .eq('room_id', id),
        ])
        return {
            room: roomRes.data,
            error: roomRes.error ? roomRes.error.message : null,
            ratingsData: ratingsRes.data || [],
        }
    }
})
import LikeButton from '@/components/rooms/LikeButton'
import PropertyImageSlider from '@/components/properties/PropertyImageSlider'
import ContactOwnerButton from '@/components/rooms/ContactOwnerButton'
import StarRating from '@/components/rooms/StarRating'
import ShareButton from '@/components/rooms/ShareButton'
import BookWithDeposit from '@/components/rooms/BookWithDeposit'
import RoomMap from '@/components/maps/RoomMap'
import { Metadata, ResolvingMetadata } from 'next'

// --- SEO: Dynamic Metadata for Google Search ---
export async function generateMetadata(
    { params }: { params: { id: string } },
    parent: ResolvingMetadata
): Promise<Metadata> {
    const { room } = await getRoomBundle(params.id)

    if (!room) return { title: 'Room Not Found | Kanelijo' }

    const previousImages = (await parent).openGraph?.images || []
    const rawRoomImage = room.images && room.images.length > 0 ? room.images[0] : null
    const ogRoomImage = rawRoomImage ? getOgImageUrl(rawRoomImage) : null
    
    // Extract city from address dynamically
    const knownCities = ['Sehore', 'Bhopal', 'Indore', 'Hoshangabad', 'Raisen', 'Dewas']
    const city = knownCities.find(c => room.address?.toLowerCase().includes(c.toLowerCase())) || 'Sehore'
    
    const amenitiesText = room.amenities && room.amenities.length > 0 
        ? ` Amenities: ${room.amenities.slice(0, 4).join(', ')}.` 
        : '';
        
    const description = `${room.title} — a verified ${room.room_type} near ${room.landmark || room.address} in ${city}. Monthly rent ₹${room.rent_monthly?.toLocaleString('en-IN')}.${amenitiesText} Zero brokerage, book directly on Kanelijo.`

    const ogImages = ogRoomImage
        ? [{ url: ogRoomImage, width: 1200, height: 630, alt: room.title, type: 'image/jpeg' }]
        : previousImages

    return {
        title: `${room.title} — ${room.room_type} for Rent in ${city}`,
        description,
        keywords: [`${room.room_type?.toLowerCase()} in ${city.toLowerCase()}`, `rooms near ${(room.landmark || '').toLowerCase()}`, `rent room ${city.toLowerCase()}`, `${room.room_type?.toLowerCase()} ${city.toLowerCase()}`, 'kanelijo', 'zero brokerage'],
        alternates: { canonical: `https://www.kanelijo.com/rooms/${params.id}` },
        openGraph: {
            title: `${room.title} — ₹${room.rent_monthly?.toLocaleString('en-IN')}/mo in ${city}`,
            description,
            url: `https://www.kanelijo.com/rooms/${params.id}`,
            siteName: 'Kanelijo',
            images: ogImages,
            type: 'article',
        },
        twitter: {
            card: 'summary_large_image',
            title: `${room.title} — ${room.room_type} in ${city}`,
            description,
            images: ogRoomImage ? [ogRoomImage] : [],
        },
    }
}

export default async function RoomDetailsPage({ params }: { params: { id: string } }) {
    const supabase = createClient()

    // Start room bundle + user check (+ saved state immediately once user resolves) in parallel
    const userAndSavePromise = supabase.auth.getUser().then(async (res) => {
        const authUser = res.data.user
        if (!authUser) return { user: null, isSaved: false }
        const { data: saveState } = await supabase
            .from('saved_rooms')
            .select('id')
            .eq('user_id', authUser.id)
            .eq('room_id', params.id)
            .maybeSingle()
        return { user: authUser, isSaved: !!saveState }
    })

    const [roomBundle, authState] = await Promise.all([
        getRoomBundle(params.id),
        userAndSavePromise,
    ])

    const { room, error, ratingsData } = roomBundle
    if (error || !room) {
        notFound()
    }

    const user = authState.user
    const initialIsSaved = authState.isSaved
    const ownerProfile = Array.isArray(room.profiles) ? room.profiles[0] : room.profiles

    // Log room view for owner analytics (fire-and-forget, non-blocking)
    if (!user || user.id !== room.owner_id) {
        supabase
            .from('room_views')
            .insert({ room_id: room.id, viewer_id: user?.id || null })
            .then(() => {}, () => {})
    }

    let averageRating = 0
    let totalRatings = 0
    let userRating = null

    if (ratingsData && ratingsData.length > 0) {
        totalRatings = ratingsData.length
        const sum = ratingsData.reduce((acc, curr) => acc + curr.rating, 0)
        averageRating = sum / totalRatings
        
        if (user) {
            const userRatingObj = ratingsData.find(r => r.user_id === user.id)
            if (userRatingObj) {
                userRating = userRatingObj.rating
            }
        }
    }

    // Parse Guest Listing Details if present
    const guestListingMatch = room.description?.match(/\[🚨 GUEST LISTING - OWNER CONTACT\]\nName: (.*)\nPhone: (.*)/);
    const isGuestListing = !!guestListingMatch;
    const guestName = isGuestListing ? guestListingMatch[1].trim() : null;
    const guestPhone = isGuestListing ? guestListingMatch[2].trim() : null;

    // Remove the guest block from the visible description to clean it up
    const cleanDescription = isGuestListing 
        ? room.description.replace(/\[🚨 GUEST LISTING - OWNER CONTACT\]\nName: .*\nPhone: .*\n\n/, '')
        : room.description;

    const defaultImage = "/images/default_room.png"
    const images = room.images && room.images.length > 0 ? room.images : [defaultImage]

    // Apple-minimalist bento card surface styling
    const cardStyle = "bg-[var(--bg-surface)] p-6 md:p-8 rounded-[24px] shadow-[var(--shadow-bento)] border border-[var(--border-subtle)] transition-colors"

    // JSON-LD Structured Data for Google Rich Snippets
    const knownCities = ['Sehore', 'Bhopal', 'Indore', 'Hoshangabad', 'Raisen', 'Dewas']
    const detailCity = knownCities.find(c => room.address?.toLowerCase().includes(c.toLowerCase())) || 'Sehore'
    
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'LodgingBusiness',
        name: room.title,
        image: images[0],
        description: `Verified ${room.room_type} near ${room.landmark || room.address} in ${detailCity}. Monthly rent ₹${room.rent_monthly?.toLocaleString('en-IN')}. Zero brokerage on Kanelijo.`,
        url: `https://kanelijo.com/rooms/${room.id}`,
        address: {
            '@type': 'PostalAddress',
            streetAddress: room.landmark || '',
            addressLocality: detailCity,
            addressRegion: 'Madhya Pradesh',
            addressCountry: 'IN',
        },
        geo: room.latitude && room.longitude ? {
            '@type': 'GeoCoordinates',
            latitude: room.latitude,
            longitude: room.longitude,
        } : undefined,
        priceRange: `₹${room.rent_monthly || 0}/month`,
        amenityFeature: (room.amenities || []).map((a: string) => ({
            '@type': 'LocationFeatureSpecification',
            name: a,
            value: true,
        })),
        aggregateRating: averageRating > 0 ? {
            '@type': 'AggregateRating',
            ratingValue: averageRating,
            reviewCount: totalRatings,
            bestRating: 5,
        } : undefined,
        brand: {
            '@type': 'Brand',
            name: 'Kanelijo',
        },
        offers: {
            '@type': 'Offer',
            url: `https://kanelijo.com/rooms/${room.id}`,
            priceCurrency: 'INR',
            price: room.rent_monthly || 0,
            availability: 'https://schema.org/InStock',
        },
    }

    return (
        <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen pb-20 pt-4 sm:pt-6 font-sans">
            {/* Add JSON-LD to the page */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 md:space-y-6">
                
                {/* Working Breadcrumb Navigation */}
                <div className="flex items-center justify-between gap-3 text-xs font-medium text-[var(--text-secondary)] py-1">
                    <nav className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-hide py-1">
                        <Link href="/" className="hover:text-[#FF9F0A] transition-colors flex items-center gap-1 text-[var(--text-secondary)]">
                            Home
                        </Link>
                        <span className="text-[var(--border-strong)]">/</span>
                        <Link href="/rooms" className="hover:text-[#FF9F0A] transition-colors text-[var(--text-secondary)]">
                            Rooms
                        </Link>
                        <span className="text-[var(--border-strong)]">/</span>
                        <Link href={`/rooms?city=${encodeURIComponent(detailCity)}`} className="hover:text-[#FF9F0A] transition-colors text-[var(--text-secondary)]">
                            {detailCity}
                        </Link>
                        <span className="text-[var(--border-strong)]">/</span>
                        <span className="text-[var(--text-primary)] font-semibold truncate max-w-[140px] sm:max-w-xs">
                            {room.title}
                        </span>
                    </nav>
                    <Link 
                        href="/rooms" 
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[#FF9F0A]/50 hover:text-[#FF6B4A] bg-[var(--bg-surface)] px-3.5 py-1.5 rounded-full border border-[var(--border-subtle)] shadow-sm transition-all shrink-0"
                    >
                        <span className="text-[11px]">←</span> All Rooms
                    </Link>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 md:gap-8">
                    
                    {/* Left/Main Column */}
                    <div className="xl:col-span-2 space-y-6 md:space-y-8">
                        
                        {/* 1. Image Gallery Block (ON TOP) */}
                        <PropertyImageSlider images={images} title={room.title} />

                        {/* 2. Header Info Block */}
                        <div className={cardStyle}>
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                                <div className="flex-1">
                                    <div className="flex flex-wrap items-center gap-2 mb-3">
                                        <span className="inline-block px-3 py-1 bg-[#FF9F0A]/15 text-[#FF6B4A] border border-[#FF9F0A]/30 text-xs font-semibold rounded-full uppercase tracking-wider">
                                            {room.room_type}
                                        </span>
                                        {room.tenant_type && (
                                            <span className="inline-block px-3 py-1 bg-[var(--bg-canvas)] text-[var(--text-secondary)] border border-[var(--border-subtle)] text-xs font-medium rounded-full capitalize">
                                                {room.tenant_type}
                                            </span>
                                        )}
                                    </div>
                                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-3 leading-tight">
                                        {room.title}
                                    </h1>
                                    
                                    <div className="flex items-center gap-2 mb-4">
                                        <StarRating roomId={room.id} initialRating={averageRating} readOnly size="sm" showLabel={false} />
                                        <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                                            {averageRating > 0 ? averageRating.toFixed(1) : 'New'} 
                                            <span className="text-[var(--text-secondary)] font-normal ml-1">({totalRatings} review{totalRatings !== 1 ? 's' : ''})</span>
                                        </span>
                                    </div>

                                    <div className="flex items-start text-[var(--text-secondary)] font-medium gap-2 text-sm sm:text-base">
                                        <i className="fa-solid fa-location-dot text-[#FF9F0A] text-base flex-shrink-0 mt-1" />
                                        <span>{room.landmark ? `${room.landmark}, ${room.address}` : room.address}</span>
                                    </div>
                                </div>
                                
                                <div className="flex flex-row md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-4 md:pt-0 border-[var(--border-subtle)] min-w-[200px]">
                                    <div className="flex items-center gap-2.5 order-2 md:order-1">
                                         <ShareButton 
                                             title={room.title}
                                             text={`Check out this ${room.room_type} in ${room.address.split(',')[0]} on Kanelijo!`}
                                             url={`/rooms/${room.id}`}
                                             variant="icon"
                                             rent={room.rent_monthly}
                                             deposit={room.security_deposit}
                                             location={room.landmark ? `${room.landmark}, ${room.address}` : room.address}
                                             roomType={room.room_type}
                                             ownerName={isGuestListing ? guestName || undefined : ownerProfile?.full_name || undefined}
                                             imageUrl={images[0]}
                                         />
                                         <LikeButton roomId={room.id} initialIsSaved={initialIsSaved} className="relative transition-transform hover:scale-105" />
                                    </div>
                                    <div className="order-1 md:order-2 text-left md:text-right mt-0 md:mt-4">
                                        <div className="text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-[#FF6B4A] flex items-center tabular-nums">
                                            <i className="fa-solid fa-indian-rupee-sign text-xl md:text-2xl mr-1" />
                                            {room.rent_monthly?.toLocaleString('en-IN')}
                                        </div>
                                        <span className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block text-left md:text-right mt-0.5">/ month</span>
                                        <div className="mt-2 flex items-center md:justify-end">
                                            <div className="bg-[var(--bg-canvas)] px-3 py-1 rounded-full text-xs font-medium text-[var(--text-secondary)] border border-[var(--border-subtle)] tabular-nums">
                                                Deposit: ₹{room.security_deposit ? room.security_deposit.toLocaleString('en-IN') : 0}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 3. Property Description & Rules */}
                        <div className={cardStyle}>
                            <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">
                                About this Property
                            </h2>
                            <div className="w-12 h-0.5 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] rounded-full mb-5" />
                            <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                                {cleanDescription || "No description provided by the owner."}
                            </p>

                            {room.rules && (
                                <div className="mt-8 pt-7 border-t border-[var(--border-subtle)]">
                                    <h3 className="text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-3 flex items-center gap-2">
                                        <i className="fa-solid fa-shield-halved text-[#FF9F0A] text-base" /> House Rules
                                    </h3>
                                    <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                                        {room.rules}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* 4. Amenities */}
                        <div className={cardStyle}>
                            <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">
                                Amenities Included
                            </h2>
                            <div className="w-12 h-0.5 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] rounded-full mb-5" />
                            {room.amenities && room.amenities.length > 0 ? (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5">
                                    {room.amenities.map((amenity: string, idx: number) => (
                                        <div key={idx} className="flex items-center gap-3 text-[var(--text-primary)] font-medium bg-[var(--bg-canvas)] px-4 py-3 rounded-xl border border-[var(--border-subtle)] transition-colors hover:border-[#FF9F0A]/40">
                                            <i className="fa-solid fa-circle-check text-[#30D158] text-base" />
                                            <span className="text-sm">{amenity}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-[var(--text-secondary)] mt-4 text-sm">No specific amenities listed.</p>
                            )}
                        </div>

                        {/* 5. Nearby Places */}
                        <div className={cardStyle}>
                            <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">
                                Nearby Places
                            </h2>
                            <div className="w-12 h-0.5 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] rounded-full mb-5" />
                            <div className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-5 sm:p-6 rounded-2xl">
                                <p className="text-[var(--text-secondary)] text-sm font-medium">
                                    Landmark: <span className="font-semibold text-[var(--text-primary)]">{room.landmark || "Not provided"}</span>
                                </p>
                                
                                {room.nearby_places && room.nearby_places.length > 0 ? (
                                    <div className="mt-5">
                                        <h3 className="text-[11px] font-semibold text-[var(--text-secondary)] mb-3.5 uppercase tracking-wider">Owner Added Ecosystem</h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {room.nearby_places.map((place: any, idx: number) => {
                                                let faClass = 'fa-solid fa-location-dot'
                                                if (place.category === 'library') faClass = 'fa-solid fa-book-open'
                                                else if (place.category === 'school') faClass = 'fa-solid fa-graduation-cap'
                                                else if (place.category === 'shop') faClass = 'fa-solid fa-bag-shopping'
                                                else if (place.category === 'hospital') faClass = 'fa-solid fa-heart-pulse'
                                                else if (place.category === 'transport') faClass = 'fa-solid fa-bus'
                                                else if (place.category === 'coaching') faClass = 'fa-solid fa-book'
                                                
                                                return (
                                                    <div key={idx} className="flex items-center gap-3 bg-[var(--bg-surface)] p-3 rounded-xl border border-[var(--border-subtle)] transition-all hover:border-[#FF9F0A]/40">
                                                        <div className="bg-[#FF9F0A]/15 p-2.5 rounded-lg text-[#FF9F0A] border border-[#FF9F0A]/25 flex items-center justify-center w-10 h-10 shrink-0">
                                                            <i className={`${faClass} text-sm`} />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-[var(--text-primary)] text-sm leading-tight line-clamp-1">{place.name}</p>
                                                            <p className="text-xs text-[var(--text-secondary)] capitalize tabular-nums mt-0.5">{place.category} • {place.distance}</p>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-sm text-[var(--text-secondary)] mt-2">No additional nearby places listed by the owner.</p>
                                )}
                            </div>
                        </div>

                        {/* 6. Map Location */}
                        <div className={cardStyle}>
                            <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">
                                Location Overview
                            </h2>
                            <div className="w-12 h-0.5 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] rounded-full mb-4" />
                            <p className="text-[var(--text-secondary)] text-sm mb-5">Explore the neighborhood and precise location.</p>
                            <div className="h-[320px] w-full rounded-2xl overflow-hidden isolate z-0 border border-[var(--border-subtle)]">
                                <RoomMap 
                                    rooms={[room]} 
                                    interactive={true} 
                                    showNavigation={true}
                                    className="w-full h-full"
                                />
                            </div>

                            {/* Working Directions Navigation Button */}
                            {(() => {
                                const hasCoords = room.latitude && room.longitude && !isNaN(Number(room.latitude)) && Number(room.latitude) !== 0;
                                const destination = hasCoords 
                                    ? `${room.latitude},${room.longitude}`
                                    : encodeURIComponent(`${room.landmark ? room.landmark + ', ' : ''}${room.address}, ${detailCity}, Madhya Pradesh`);
                                return (
                                    <a
                                        href={`https://www.google.com/maps/dir/?api=1&destination=${destination}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-4 w-full flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-medium tracking-[-0.01em] py-3.5 px-6 rounded-full shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] transition-all active:scale-[0.98]"
                                    >
                                        <i className="fa-solid fa-location-arrow text-sm" />
                                        Get Directions (Google Maps)
                                    </a>
                                )
                            })()}
                        </div>

                        {/* 7. Rate This Room */}
                        <div className={cardStyle}>
                            <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">
                                Rate this Room
                            </h2>
                            <div className="w-12 h-0.5 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] rounded-full mb-5" />
                            <div className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-6 rounded-2xl flex flex-col items-center justify-center text-center">
                                {user ? (
                                    <>
                                        <p className="text-[var(--text-primary)] font-semibold mb-4">How was your experience?</p>
                                        <StarRating 
                                            roomId={room.id} 
                                            userId={user.id} 
                                            initialRating={userRating} 
                                            size="lg" 
                                        />
                                    </>
                                ) : (
                                    <>
                                        <p className="text-[var(--text-secondary)] text-sm mb-4">Sign in to leave a rating and help other students.</p>
                                        <Link href={`/login?redirect=/rooms/${room.id}`} className="px-6 py-2.5 bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] hover:opacity-90 font-medium text-sm rounded-full transition-all shadow-sm">
                                            Sign In to Rate
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column (Sidebar / Owner Info) */}
                    <div className="xl:col-span-1">
                        <div className="sticky top-24 space-y-6">
                            
                            {/* Owner Info Card */}
                            <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 shadow-[var(--shadow-bento)] border border-[var(--border-subtle)]">
                                <p className="text-[var(--text-secondary)] font-semibold mb-1 uppercase tracking-wider text-[11px]">Monthly Rent</p>
                                <div className="flex items-baseline gap-1.5 mb-6">
                                    <span className="text-4xl font-semibold tracking-[-0.03em] text-[#FF6B4A] flex items-center tabular-nums">
                                        <i className="fa-solid fa-indian-rupee-sign text-2xl mr-1" />
                                        {room.rent_monthly?.toLocaleString('en-IN')}
                                    </span>
                                    <span className="text-[var(--text-secondary)] text-sm font-medium">/month</span>
                                </div>

                                <div className="h-px bg-[var(--border-subtle)] w-full mb-5"></div>

                                <h3 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-3.5">Contact Owner</h3>
                                
                                <div className="flex items-center gap-3.5 mb-5 bg-[var(--bg-canvas)] p-3.5 rounded-xl border border-[var(--border-subtle)]">
                                    <div className="w-12 h-12 bg-[#FF9F0A]/15 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0 border border-[#FF9F0A]/25">
                                        {isGuestListing ? (
                                            <div className="text-[#FF6B4A] font-semibold text-xl">{guestName?.charAt(0).toUpperCase()}</div>
                                        ) : ownerProfile?.profile_image ? (
                                            <img src={ownerProfile.profile_image} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <i className="fa-solid fa-user text-lg text-[#FF6B4A]" />
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-[var(--text-primary)] truncate text-sm">{guestName || ownerProfile?.full_name || 'Verified Owner'}</p>
                                        <p className="text-xs text-[var(--text-secondary)] font-medium flex items-center gap-1 mt-0.5">
                                            {isGuestListing ? (
                                                <><i className="fa-solid fa-user text-[11px] text-[#FF9F0A] mr-0.5" /> Guest Owner</>
                                            ) : (
                                                <><i className="fa-solid fa-shield-halved text-[11px] text-[#30D158] mr-0.5" /> Verified Owner</>
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <ContactOwnerButton 
                                    roomId={room.id}
                                    ownerId={room.owner_id}
                                    isLoggedIn={!!user}
                                    ownerName={guestName || ownerProfile?.full_name || "Owner"}
                                    ownerPhone={guestPhone || ownerProfile?.phone || ""}
                                    ownerImage={isGuestListing ? undefined : ownerProfile?.profile_image}
                                />

                                <BookWithDeposit
                                    roomId={room.id}
                                    ownerId={room.owner_id}
                                    roomTitle={room.title}
                                    depositAmount={room.security_deposit || 0}
                                    rentAmount={room.rent_monthly || 0}
                                    isLoggedIn={!!user}
                                />
                            </div>
                            
                            {/* Trust Banner */}
                            <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 shadow-[var(--shadow-bento)] border border-[var(--border-subtle)] text-center">
                                <i className="fa-solid fa-shield-halved text-3xl mx-auto mb-3 text-[#FF9F0A] block text-center" />
                                <h4 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-1.5">Kanelijo Protection</h4>
                                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                    We verify room details, but always visit the property before making any payment. We never charge brokerage fees.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
