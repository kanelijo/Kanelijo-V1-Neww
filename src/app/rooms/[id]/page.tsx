import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
// Icons powered by Font Awesome Kit

// Force dynamic rendering so room details are always fresh
export const dynamic = 'force-dynamic'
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
    const supabase = createClient()
    const { data: room } = await supabase
        .from('rooms')
        .select('title, landmark, address, room_type, rent_monthly, images, amenities')
        .eq('id', params.id)
        .single()

    if (!room) return { title: 'Room Not Found | Kanelijo' }

    const previousImages = (await parent).openGraph?.images || []
    const roomImage = room.images && room.images.length > 0 ? room.images[0] : null
    
    // Extract city from address dynamically
    const knownCities = ['Sehore', 'Bhopal', 'Indore', 'Hoshangabad', 'Raisen', 'Dewas']
    const city = knownCities.find(c => room.address?.toLowerCase().includes(c.toLowerCase())) || 'Sehore'
    
    const amenitiesText = room.amenities && room.amenities.length > 0 
        ? ` Amenities: ${room.amenities.slice(0, 4).join(', ')}.` 
        : '';
        
    const description = `${room.title} — a verified ${room.room_type} near ${room.landmark || room.address} in ${city}. Monthly rent ₹${room.rent_monthly?.toLocaleString('en-IN')}.${amenitiesText} Zero brokerage, book directly on Kanelijo.`

    return {
        title: `${room.title} — ${room.room_type} for Rent in ${city}`,
        description,
        keywords: [`${room.room_type?.toLowerCase()} in ${city.toLowerCase()}`, `rooms near ${(room.landmark || '').toLowerCase()}`, `rent room ${city.toLowerCase()}`, `${room.room_type?.toLowerCase()} ${city.toLowerCase()}`, 'kanelijo', 'zero brokerage'],
        alternates: { canonical: `https://kanelijo.com/rooms/${params.id}` },
        openGraph: {
            title: `${room.title} — ₹${room.rent_monthly?.toLocaleString('en-IN')}/mo in ${city}`,
            description,
            images: roomImage ? [roomImage, ...previousImages] : previousImages,
            type: 'article',
        },
        twitter: {
            card: 'summary_large_image',
            title: `${room.title} — ${room.room_type} in ${city}`,
            description,
            images: roomImage ? [roomImage] : [],
        },
    }
}

export default async function RoomDetailsPage({ params }: { params: { id: string } }) {
    const supabase = createClient()
    
    // 1. Fetch Room Data with Owner Profile
    const { data: room, error } = await supabase
        .from('rooms')
        .select('*, profiles(full_name, phone, profile_image)')
        .eq('id', params.id)
        .single()

    if (error || !room) {
        notFound()
    }

    // 2. Fetch User Save State
    const { data: { user } } = await supabase.auth.getUser()
    
    let initialIsSaved = false
    
    if (user) {
        const { data: saveState } = await supabase
            .from('saved_rooms')
            .select('id')
            .eq('user_id', user.id)
            .eq('room_id', room.id)
            .single()
        if (saveState) initialIsSaved = true
    }

    // 2b. Log room view for owner analytics (fire-and-forget, non-blocking)
    if (!user || user.id !== room.owner_id) {
        supabase
            .from('room_views')
            .insert({ room_id: room.id, viewer_id: user?.id || null })
            .then(() => {}, () => {})
    }

    // 3. Fetch Room Ratings
    const { data: ratingsData } = await supabase
        .from('room_ratings')
        .select('rating, user_id')
        .eq('room_id', room.id)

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

    // Subtle 3D card elevation styling
    const cardStyle = "bg-white p-6 md:p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100/80 transition-all duration-300 hover:shadow-[0_12px_36px_rgb(0,0,0,0.09)] hover:-translate-y-0.5"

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
        <div className="bg-gray-50 min-h-screen pb-20 pt-1 sm:pt-2 font-sans">
            {/* Add JSON-LD to the page */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 md:space-y-6">
                
                {/* Working Breadcrumb Navigation */}
                <div className="flex items-center justify-between gap-3 text-xs font-semibold text-gray-500 py-1">
                    <nav className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-hide py-1">
                        <Link href="/" className="hover:text-[#E83A30] transition-colors flex items-center gap-1 text-gray-500">
                            Home
                        </Link>
                        <span className="text-gray-300">/</span>
                        <Link href="/rooms" className="hover:text-[#E83A30] transition-colors text-gray-500">
                            Rooms
                        </Link>
                        <span className="text-gray-300">/</span>
                        <Link href={`/rooms?city=${encodeURIComponent(detailCity)}`} className="hover:text-[#E83A30] transition-colors text-gray-500">
                            {detailCity}
                        </Link>
                        <span className="text-gray-300">/</span>
                        <span className="text-gray-900 font-bold truncate max-w-[140px] sm:max-w-xs">
                            {room.title}
                        </span>
                    </nav>
                    <Link 
                        href="/rooms" 
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 hover:text-[#E83A30] bg-white px-3.5 py-1.5 rounded-full border border-gray-200 shadow-sm transition-all hover:border-[#E83A30]/30 hover:shadow"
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

                        {/* 2. Header Info Block (Below Image Gallery with 3D Card Elevation) */}
                        <div className={cardStyle}>
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="inline-block px-3 py-1 bg-orange-100 text-[#E83A30] text-xs font-black rounded-lg uppercase tracking-wider">
                                            {room.room_type}
                                        </span>
                                        {room.tenant_type && (
                                            <span className="inline-block px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-lg capitalize">
                                                {room.tenant_type}
                                            </span>
                                        )}
                                    </div>
                                    <h1 className="text-2xl md:text-3xl font-black text-gray-900 mb-3 tracking-tight leading-tight">
                                        {room.title}
                                    </h1>
                                    
                                    <div className="flex items-center gap-2 mb-4">
                                        <StarRating roomId={room.id} initialRating={averageRating} readOnly size="sm" showLabel={false} />
                                        <span className="text-sm font-bold text-gray-600">
                                            {averageRating > 0 ? averageRating.toFixed(1) : 'New'} 
                                            <span className="text-gray-400 font-medium ml-1">({totalRatings} review{totalRatings !== 1 ? 's' : ''})</span>
                                        </span>
                                    </div>

                                    <div className="flex items-start text-gray-600 font-medium gap-2">
                                        <i className="fa-solid fa-location-dot text-[#E83A30] text-lg flex-shrink-0 mt-0.5" />
                                        <span>{room.landmark ? `${room.landmark}, ${room.address}` : room.address}</span>
                                    </div>
                                </div>
                                
                                <div className="flex flex-row md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-4 md:pt-0 border-gray-100 min-w-[200px]">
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
                                             ownerName={isGuestListing ? guestName || undefined : room.profiles?.full_name || undefined}
                                         />
                                         <LikeButton roomId={room.id} initialIsSaved={initialIsSaved} className="relative transition-transform hover:scale-110" />
                                    </div>
                                    <div className="order-1 md:order-2 text-left md:text-right">
                                        <div className="text-2xl md:text-3xl font-black text-[#E83A30] flex items-center">
                                            <i className="fa-solid fa-indian-rupee-sign text-xl md:text-2xl mr-1" />
                                            {room.rent_monthly?.toLocaleString('en-IN')}
                                        </div>
                                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block text-left md:text-right mt-0.5">/ month</span>
                                        <div className="mt-2 flex items-center md:justify-end">
                                            <div className="bg-gray-100 px-2.5 py-1 rounded-lg text-xs font-bold text-gray-600 border border-gray-200">
                                                Deposit: ₹{room.security_deposit ? room.security_deposit.toLocaleString('en-IN') : 0}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 3. Property Description & Rules */}
                        <div className={cardStyle}>
                            <h2 className="text-2xl font-black text-gray-900 mb-5 relative inline-block">
                                About this Property
                                <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-gradient-to-r from-[#E83A30] to-[#F0994E] rounded-full"></span>
                            </h2>
                            <p className="text-gray-600 leading-relaxed whitespace-pre-wrap text-base font-medium mt-6">
                                {cleanDescription || "No description provided by the owner."}
                            </p>

                            {room.rules && (
                                <div className="mt-8 pt-8 border-t border-gray-100">
                                    <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                        <i className="fa-solid fa-shield-halved text-orange-500 text-lg mr-1" /> House Rules
                                    </h3>
                                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap font-medium">
                                        {room.rules}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* 4. Amenities */}
                        <div className={cardStyle}>
                            <h2 className="text-2xl font-black text-gray-900 mb-6 relative inline-block">
                                Amenities Included
                                <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-gradient-to-r from-[#E83A30] to-[#F0994E] rounded-full"></span>
                            </h2>
                            {room.amenities && room.amenities.length > 0 ? (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-6 mt-6">
                                    {room.amenities.map((amenity: string, idx: number) => (
                                        <div key={idx} className="flex items-center gap-3 text-gray-800 font-bold bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 transition-colors hover:border-orange-200 hover:bg-orange-50/50">
                                            <i className="fa-solid fa-circle-check text-[#E83A30] text-lg" />
                                            <span className="text-sm">{amenity}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 mt-6 font-medium">No specific amenities listed.</p>
                            )}
                        </div>

                        {/* 5. Nearby Places */}
                        <div className={cardStyle}>
                            <h2 className="text-2xl font-black text-gray-900 mb-6 relative inline-block">
                                Nearby Places
                                <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-gradient-to-r from-[#E83A30] to-[#F0994E] rounded-full"></span>
                            </h2>
                            <div className="bg-orange-50/50 border border-orange-100 p-6 rounded-2xl mt-6">
                                <p className="text-gray-600 font-medium">
                                    Landmark: <span className="font-bold text-gray-900">{room.landmark || "Not provided"}</span>
                                </p>
                                
                                {room.nearby_places && room.nearby_places.length > 0 ? (
                                    <div className="mt-6">
                                        <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Owner Added Ecosystem</h3>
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
                                                    <div key={idx} className="flex items-center gap-3 bg-white p-3 rounded-xl border border-orange-100 shadow-sm transition-all hover:shadow-md hover:border-orange-300">
                                                        <div className="bg-orange-100 p-2.5 rounded-lg text-orange-600 border border-orange-200 flex items-center justify-center w-10 h-10">
                                                            <i className={`${faClass} text-base flex-shrink-0`} />
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900 text-sm leading-tight line-clamp-1">{place.name}</p>
                                                            <p className="text-xs text-gray-500 capitalize">{place.category} • {place.distance}</p>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500 mt-2">No additional nearby places listed by the owner.</p>
                                )}
                            </div>
                        </div>

                        {/* 6. Map Location */}
                        <div className={cardStyle}>
                            <h2 className="text-2xl font-black text-gray-900 mb-6 relative inline-block">
                                Location Overview
                                <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-gradient-to-r from-[#E83A30] to-[#F0994E] rounded-full"></span>
                            </h2>
                            <p className="text-gray-500 font-medium mb-6">Explore the neighborhood and precise location.</p>
                            <div className="h-[320px] w-full rounded-2xl overflow-hidden shadow-inner isolate z-0 border border-gray-200">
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
                                        className="mt-4 w-full flex items-center justify-center gap-3 bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-95 text-white font-bold py-3.5 px-6 rounded-2xl shadow-md shadow-orange-500/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
                                    >
                                        <i className="fa-solid fa-location-arrow text-lg" />
                                        Get Directions (Google Maps)
                                    </a>
                                )
                            })()}
                        </div>

                        {/* 7. Rate This Room */}
                        <div className={cardStyle}>
                            <h2 className="text-2xl font-black text-gray-900 mb-6 relative inline-block">
                                Rate this Room
                                <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-gradient-to-r from-[#E83A30] to-[#F0994E] rounded-full"></span>
                            </h2>
                            <div className="bg-gray-50 border border-gray-100 p-6 rounded-2xl mt-6 flex flex-col items-center justify-center text-center">
                                {user ? (
                                    <>
                                        <p className="text-gray-900 font-bold mb-4">How was your experience?</p>
                                        <StarRating 
                                            roomId={room.id} 
                                            userId={user.id} 
                                            initialRating={userRating} 
                                            size="lg" 
                                        />
                                    </>
                                ) : (
                                    <>
                                        <p className="text-gray-500 font-medium mb-4">Sign in to leave a rating and help other students.</p>
                                        <Link href={`/login?redirect=/rooms/${room.id}`} className="px-6 py-2.5 bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-xl transition-all shadow-md">
                                            Sign In to Rate
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column (Sidebar / Owner Info) */}
                    <div className="xl:col-span-1">
                        <div className="sticky top-20 space-y-6">
                            
                            {/* Owner Info Card */}
                            <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100/80">
                                <p className="text-gray-500 font-semibold mb-1 uppercase tracking-wider text-xs">Monthly Rent</p>
                                <div className="flex items-end gap-1 mb-6">
                                    <span className="text-4xl font-black text-[#E83A30] flex items-center">
                                        <i className="fa-solid fa-indian-rupee-sign text-2xl mr-1" />
                                        {room.rent_monthly?.toLocaleString('en-IN')}
                                    </span>
                                    <span className="text-gray-500 font-medium mb-1">/month</span>
                                </div>

                                <div className="h-px bg-gray-100 w-full mb-6"></div>

                                <h3 className="font-bold text-gray-900 mb-4">Contact Owner</h3>
                                
                                <div className="flex items-center gap-4 mb-6 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                                        {isGuestListing ? (
                                            <div className="text-[#E83A30] font-bold text-xl">{guestName?.charAt(0).toUpperCase()}</div>
                                        ) : room.profiles?.profile_image ? (
                                            <img src={room.profiles.profile_image} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <i className="fa-solid fa-user text-xl text-[#E83A30]" />
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-bold text-gray-900 truncate">{guestName || room.profiles?.full_name || 'Verified Owner'}</p>
                                        <p className="text-xs text-gray-500 font-medium flex items-center gap-1 mt-0.5">
                                            {isGuestListing ? (
                                                <><i className="fa-solid fa-user text-[11px] text-orange-500 mr-0.5" /> Guest Owner</>
                                            ) : (
                                                <><i className="fa-solid fa-shield-halved text-[11px] text-green-500 mr-0.5" /> Verified Owner</>
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <ContactOwnerButton 
                                    roomId={room.id}
                                    ownerId={room.owner_id}
                                    isLoggedIn={!!user}
                                    ownerName={guestName || room.profiles?.full_name || "Owner"}
                                    ownerPhone={guestPhone || room.profiles?.phone || ""}
                                    ownerImage={isGuestListing ? undefined : room.profiles?.profile_image}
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
                            <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100/80 text-center">
                                <i className="fa-solid fa-shield-halved text-3xl mx-auto mb-3 text-[#E83A30] block text-center" />
                                <h4 className="font-bold text-gray-900 mb-2">Kanelijo Protection</h4>
                                <p className="text-xs text-gray-500 font-medium leading-relaxed">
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
