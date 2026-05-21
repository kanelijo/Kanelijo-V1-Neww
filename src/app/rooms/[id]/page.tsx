import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { MapPin, IndianRupee, Shield, CheckCircle2, User, Zap, BookOpen, GraduationCap, ShoppingBag, HeartPulse, Bus, Book, Navigation } from 'lucide-react'

// Force dynamic rendering so room details are always fresh
export const dynamic = 'force-dynamic'
import LikeButton from '@/components/rooms/LikeButton'
import BackButton from '@/components/ui/BackButton'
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
    // Only log if the viewer is NOT the owner themselves
    if (!user || user.id !== room.owner_id) {
        supabase
            .from('room_views')
            .insert({ room_id: room.id, viewer_id: user?.id || null })
            .then(() => {})
            .catch(() => {})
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

    // Animation classes for a premium feel
    const blockStyle = "bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-md hover:-translate-y-1 animate-in fade-in slide-in-from-bottom-8"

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
        <div className="bg-gray-50 min-h-screen pb-24 pt-0 md:pt-4 font-sans">
            {/* Add JSON-LD to the page */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 md:space-y-8">
                
                {/* Back Button */}
                <div className="relative mb-0 mt-2">
                     <BackButton className="relative top-0 left-0 hover:translate-x-0 group" label="Back to Search" />
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    
                    {/* Left/Main Column */}
                    <div className="xl:col-span-2 space-y-8">
                        
                        {/* Header Info Block - Removed box for cleaner look */}
                        <div className="relative py-2">
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                                <div className="flex-1">
                                    <div className="inline-block px-3 py-1 bg-orange-100 text-[#E83A30] text-xs font-black rounded-lg mb-3 uppercase tracking-wider">
                                        {room.room_type}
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
                                        <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                                        <span>{room.landmark ? `${room.landmark}, ${room.address}` : room.address}</span>
                                    </div>
                                </div>
                                
                                <div className="flex flex-col items-start md:items-end justify-start min-w-[200px]">
                                    <div className="absolute top-6 right-6 md:relative md:top-auto md:right-auto z-10 flex gap-3">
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
                                    <div className="mt-8 md:mt-4">
                                        <div className="text-2xl md:text-3xl font-black text-[#E83A30] flex items-center">
                                            <IndianRupee className="w-6 h-6 md:w-7 md:h-7 mr-1" />
                                            {room.rent_monthly}
                                        </div>
                                        <span className="text-sm font-bold text-gray-400 uppercase tracking-widest block text-left md:text-right mt-1">/ month</span>
                                    </div>
                                    <div className="mt-3 flex items-center gap-2">
                                        <div className="bg-gray-100 px-3 py-1.5 rounded-lg text-xs font-bold text-gray-600 border border-gray-200">
                                            Deposit: ₹{room.security_deposit || 0}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Image Gallery Block */}
                        <PropertyImageSlider images={images} title={room.title} />

                        {/* Property Description & Rules */}
                        <div className={blockStyle}>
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
                                        <Shield className="w-5 h-5 text-orange-500" /> House Rules
                                    </h3>
                                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap font-medium">
                                        {room.rules}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Amenities */}
                        <div className={blockStyle}>
                            <h2 className="text-2xl font-black text-gray-900 mb-6 relative inline-block">
                                Amenities Included
                                <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-gradient-to-r from-[#E83A30] to-[#F0994E] rounded-full"></span>
                            </h2>
                            {room.amenities && room.amenities.length > 0 ? (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-6 mt-6">
                                    {room.amenities.map((amenity: string, idx: number) => (
                                        <div key={idx} className="flex items-center gap-3 text-gray-800 font-bold bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 transition-colors hover:border-orange-200 hover:bg-orange-50/50">
                                            <CheckCircle2 className="w-5 h-5 text-[#E83A30]" />
                                            <span className="text-sm">{amenity}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 mt-6 font-medium">No specific amenities listed.</p>
                            )}
                        </div>

                        {/* Nearby Places */}
                        <div className={blockStyle}>
                            <h2 className="text-2xl font-black text-gray-900 mb-6 relative inline-block">
                                Nearby Places
                                <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-gradient-to-r from-[#E83A30] to-[#F0994E] rounded-full"></span>
                            </h2>
                            <div className="bg-orange-50/50 border border-orange-100 p-6 rounded-xl mt-6">
                                <p className="text-gray-600 font-medium">
                                    Landmark: <span className="font-bold text-gray-900">{room.landmark || "Not provided"}</span>
                                </p>
                                
                                {room.nearby_places && room.nearby_places.length > 0 ? (
                                    <div className="mt-6">
                                        <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Owner Added Ecosystem</h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {room.nearby_places.map((place: any, idx: number) => {
                                                let Icon = MapPin
                                                if (place.category === 'library') Icon = BookOpen
                                                else if (place.category === 'school') Icon = GraduationCap
                                                else if (place.category === 'shop') Icon = ShoppingBag
                                                else if (place.category === 'hospital') Icon = HeartPulse
                                                else if (place.category === 'transport') Icon = Bus
                                                else if (place.category === 'coaching') Icon = Book
                                                
                                                return (
                                                    <div key={idx} className="flex items-center gap-3 bg-white p-3 rounded-xl border border-orange-100 shadow-sm transition-all hover:shadow-md hover:border-orange-300">
                                                        <div className="bg-orange-100 p-2.5 rounded-lg text-orange-600 border border-orange-200">
                                                            <Icon className="w-5 h-5 flex-shrink-0" />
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

                        {/* Map Location */}
                        <div className={blockStyle}>
                            <h2 className="text-2xl font-black text-gray-900 mb-6 relative inline-block">
                                Location Overview
                                <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-gradient-to-r from-[#E83A30] to-[#F0994E] rounded-full"></span>
                            </h2>
                            <p className="text-gray-500 font-medium mb-6">Explore the neighborhood and precise location.</p>
                            <div className="h-[300px] w-full rounded-lg overflow-hidden shadow-inner isolate z-0 border border-gray-200">
                                <RoomMap 
                                    rooms={[room]} 
                                    interactive={true} 
                                    showNavigation={true}
                                    className="w-full h-full"
                                />
                            </div>
                            {/* Navigate in Google Maps */}
                            {room.latitude && room.longitude && (
                                <a
                                    href={`https://www.google.com/maps/dir/?api=1&destination=${room.latitude},${room.longitude}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-4 w-full flex items-center justify-center gap-3 bg-[#E83A30] hover:bg-[#d03326] text-white font-bold py-3.5 px-6 rounded-xl shadow-md transition-all"
                                >
                                    <Navigation className="w-5 h-5" />
                                    Navigate in Google Maps
                                </a>
                            )}
                        </div>

                        {/* Rate This Room */}
                        <div className={blockStyle}>
                            <h2 className="text-2xl font-black text-gray-900 mb-6 relative inline-block">
                                Rate this Room
                                <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-gradient-to-r from-[#E83A30] to-[#F0994E] rounded-full"></span>
                            </h2>
                            <div className="bg-gray-50 border border-gray-100 p-6 rounded-xl mt-6 flex flex-col items-center justify-center text-center">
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
                        <div className="sticky top-28 space-y-6">
                            
                            {/* Owner Info Card */}
                            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                                <p className="text-gray-500 font-semibold mb-1 uppercase tracking-wider text-xs">Monthly Rent</p>
                                <div className="flex items-end gap-1 mb-6">
                                    <span className="text-4xl font-black text-[#E83A30] flex items-center">
                                        <IndianRupee className="w-8 h-8" />
                                        {room.rent_monthly?.toLocaleString('en-IN')}
                                    </span>
                                    <span className="text-gray-500 font-medium mb-1">/month</span>
                                </div>

                                <div className="h-px bg-gray-100 w-full mb-6"></div>

                                <h3 className="font-bold text-gray-900 mb-4">Contact Owner</h3>
                                
                                <div className="flex items-center gap-4 mb-6 bg-gray-50 p-4 rounded-2xl">
                                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center overflow-hidden">
                                        {isGuestListing ? (
                                            <div className="text-[#E83A30] font-bold text-xl">{guestName?.charAt(0).toUpperCase()}</div>
                                        ) : room.profiles?.profile_image ? (
                                            <img src={room.profiles.profile_image} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <User className="w-6 h-6 text-[#E83A30]" />
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900">{guestName || room.profiles?.full_name || 'Verified Owner'}</p>
                                        <p className="text-xs text-gray-500 font-medium flex items-center gap-1 mt-0.5">
                                            {isGuestListing ? (
                                                <><User className="w-3 h-3 text-orange-500"/> Guest Owner</>
                                            ) : (
                                                <><Shield className="w-3 h-3 text-green-500"/> Verified Owner</>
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
                            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 text-center">
                                <Shield className="w-8 h-8 mx-auto mb-3 text-[#E83A30]" />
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
