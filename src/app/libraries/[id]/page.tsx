import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import { MapPin, BookOpen, Users, Wifi, Wind, Coffee, Zap, Info, ShieldCheck, Clock, IndianRupee, Star } from 'lucide-react'
import BackButton from '@/components/ui/BackButton'
import ReviewSection from '@/components/ui/ReviewSection'
import ContactOwnerButton from '@/components/rooms/ContactOwnerButton'
import RoomDetailGallery from '@/components/rooms/RoomDetailGallery'
import { Metadata, ResolvingMetadata } from 'next'

export const dynamic = 'force-dynamic'

const AMENITY_ICONS: Record<string, any> = {
    'WiFi': Wifi,
    'AC': Wind,
    'Water': Coffee,
    'Personal Desk': Zap,
    'Discussion Room': Users,
}

// --- SEO: Dynamic Metadata for Library Detail ---
export async function generateMetadata(
    { params }: { params: { id: string } },
    parent: ResolvingMetadata
): Promise<Metadata> {
    const supabase = createClient()
    const { data: library } = await supabase
        .from('libraries')
        .select('title, address, landmark, monthly_fee, seating_capacity, images, amenities')
        .eq('id', params.id)
        .single()

    if (!library) return { title: 'Library Not Found | Kanelijo' }

    const knownCities = ['Sehore', 'Bhopal', 'Indore', 'Hoshangabad', 'Raisen', 'Dewas']
    const city = knownCities.find(c => library.address?.toLowerCase().includes(c.toLowerCase())) || 'Sehore'
    const libImage = library.images?.[0] || null
    const amenitiesText = library.amenities?.length ? ` Facilities: ${library.amenities.slice(0, 4).join(', ')}.` : ''
    
    const description = `${library.title} — a verified study library near ${library.landmark || library.address} in ${city}. ₹${library.monthly_fee?.toLocaleString('en-IN')}/month, ${library.seating_capacity} seats.${amenitiesText} Find & compare on Kanelijo.`

    return {
        title: `${library.title} — Study Library in ${city} | ₹${library.monthly_fee}/mo`,
        description,
        keywords: [`library in ${city.toLowerCase()}`, `study library ${city.toLowerCase()}`, `reading room ${city.toLowerCase()}`, `${library.title?.toLowerCase()}`, 'kanelijo library'],
        alternates: { canonical: `https://kanelijo.com/libraries/${params.id}` },
        openGraph: {
            title: `${library.title} — ₹${library.monthly_fee}/mo in ${city}`,
            description,
            images: libImage ? [libImage] : [],
            type: 'article',
        },
        twitter: {
            card: 'summary_large_image',
            title: `${library.title} — Study Library in ${city}`,
            description,
            images: libImage ? [libImage] : [],
        },
    }
}

export default async function LibraryDetailPage({ params }: { params: { id: string } }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data: library, error } = await supabase
        .from('libraries')
        .select(`
            *,
            profiles!owner_id(full_name, phone, is_premium_library, profile_image)
        `)
        .eq('id', params.id)
        .single()

    if (error || !library) {
        notFound()
    }

    // Fetch ratings
    const { data: ratingsData } = await supabase
        .from('library_ratings')
        .select('rating')
        .eq('library_id', library.id)
    
    const totalReviews = ratingsData?.length || 0
    const avgRating = totalReviews > 0
        ? (ratingsData!.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
        : null

    const owner = library.profiles as any
    const images = library.images && library.images.length > 0 ? library.images : ['https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=2070&auto=format&fit=crop']
    // Build JSON-LD for individual library
    const knownCities = ['Sehore', 'Bhopal', 'Indore', 'Hoshangabad', 'Raisen', 'Dewas']
    const libCity = knownCities.find(c => library.address?.toLowerCase().includes(c.toLowerCase())) || 'Sehore'
    const libraryJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Library',
        name: library.title,
        image: images[0],
        description: `Verified study library near ${library.landmark || library.address} in ${libCity}. ₹${library.monthly_fee}/month, ${library.seating_capacity} seats.`,
        url: `https://kanelijo.com/libraries/${library.id}`,
        address: {
            '@type': 'PostalAddress',
            streetAddress: library.landmark || '',
            addressLocality: libCity,
            addressRegion: 'Madhya Pradesh',
            addressCountry: 'IN',
        },
        priceRange: `₹${library.monthly_fee}/month`,
        amenityFeature: (library.amenities || []).map((a: string) => ({
            '@type': 'LocationFeatureSpecification',
            name: a,
            value: true,
        })),
        aggregateRating: avgRating ? {
            '@type': 'AggregateRating',
            ratingValue: parseFloat(avgRating),
            reviewCount: totalReviews,
            bestRating: 5,
        } : undefined,
    };

    return (
        <div className="min-h-screen bg-white pb-24">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(libraryJsonLd) }} />
            {/* Top Navigation Row */}
            <div className="bg-white border-b border-gray-100 px-4 sm:px-8 pt-20 pb-4 max-w-7xl mx-auto">
                <BackButton label="Back to Libraries" />
            </div>

            {/* Image Gallery — same as rooms */}
            <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-4">
                <RoomDetailGallery images={images} />
            </div>

            {/* Main Content — pdffiller inspired clean 2-col layout */}
            <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
                    
                    {/* Left Content — 2/3 */}
                    <div className="lg:col-span-2 space-y-8">
                        
                        {/* Header Section */}
                        <div>
                            <div className="flex flex-wrap gap-2 mb-3">
                                <span className="bg-orange-50 text-orange-600 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-1.5 border border-orange-100">
                                    <BookOpen className="w-3.5 h-3.5" /> Library
                                </span>
                                {owner?.is_premium_library && (
                                    <span className="bg-yellow-400 text-gray-900 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-1 shadow-sm">
                                        <div className="w-1.5 h-1.5 bg-gray-900 rounded-full animate-bounce"></div> Sponsored
                                    </span>
                                )}
                            </div>
                            
                            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 tracking-tight leading-tight mb-3">
                                {library.title}
                            </h1>
                            
                            <div className="flex flex-wrap items-center gap-4 text-gray-500">
                                <p className="flex items-center font-medium text-base">
                                    <MapPin className="w-4 h-4 mr-1.5 text-gray-400" />
                                    {library.landmark ? `${library.landmark}, ` : ''}{library.address}
                                </p>
                                {avgRating && (
                                    <div className="flex items-center gap-1.5 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-100">
                                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                        <span className="font-black text-gray-900 text-sm">{avgRating}</span>
                                        <span className="text-gray-400 text-xs font-medium">({totalReviews})</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick Stats Row */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 text-center">
                                <Users className="w-5 h-5 text-blue-500 mx-auto mb-2" />
                                <p className="text-xl font-black text-gray-900">{library.seating_capacity}</p>
                                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Seats</p>
                            </div>
                            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 text-center">
                                <IndianRupee className="w-5 h-5 text-green-500 mx-auto mb-2" />
                                <p className="text-xl font-black text-gray-900">₹{library.monthly_fee?.toLocaleString('en-IN')}</p>
                                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Per Month</p>
                            </div>
                            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 text-center">
                                <ShieldCheck className="w-5 h-5 text-green-500 mx-auto mb-2" />
                                <p className="text-xl font-black text-gray-900">Verified</p>
                                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Host</p>
                            </div>
                            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 text-center">
                                <Clock className="w-5 h-5 text-orange-500 mx-auto mb-2" />
                                <p className="text-xl font-black text-gray-900">{library.opening_time || '6 AM'}</p>
                                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Opens</p>
                            </div>
                        </div>

                        <div className="h-px bg-gray-100"></div>

                        {/* Description */}
                        {library.description && (
                            <div>
                                <h2 className="text-xl font-black text-gray-900 mb-4 flex items-center gap-2">
                                    <Info className="w-5 h-5 text-gray-400" /> About this Library
                                </h2>
                                <p className="text-gray-600 leading-relaxed max-w-3xl whitespace-pre-line text-base">
                                    {library.description}
                                </p>
                            </div>
                        )}

                        {/* Amenities */}
                        {library.amenities && library.amenities.length > 0 && (
                            <div>
                                <h2 className="text-xl font-black text-gray-900 mb-4">Facilities & Amenities</h2>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {library.amenities.map((amenity: string) => {
                                        const Icon = AMENITY_ICONS[amenity] || Zap
                                        return (
                                            <div key={amenity} className="flex items-center gap-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
                                                <Icon className="w-5 h-5 text-gray-400" />
                                                <span className="font-bold text-gray-700">{amenity}</span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}

                        <div className="h-px bg-gray-100"></div>

                        {/* Ratings & Reviews */}
                        <ReviewSection 
                            entityId={library.id} 
                            entityType="library" 
                            currentUserId={user?.id}
                            ownerId={library.owner_id}
                        />
                    </div>

                    {/* Right Sidebar — 1/3 */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-6">
                            {/* Pricing Card */}
                            <div className="bg-white rounded-2xl p-6 shadow-xl shadow-gray-200/50 border border-gray-200">
                                <p className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-2">Monthly Fee</p>
                                <div className="flex items-baseline gap-1 mb-6">
                                    <span className="text-5xl font-black text-gray-900 tracking-tighter">
                                        ₹{library.monthly_fee?.toLocaleString('en-IN')}
                                    </span>
                                    <span className="text-gray-500 font-medium">/mo</span>
                                </div>

                                <div className="space-y-4 pt-6 border-t border-gray-100">
                                    <h3 className="font-bold text-gray-900">Owner Details</h3>
                                    <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
                                        <div className="w-12 h-12 bg-[#F0994E] rounded-xl flex items-center justify-center text-white font-black text-xl shadow-inner overflow-hidden">
                                            {owner?.profile_image ? (
                                                <img src={owner.profile_image} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                owner?.full_name?.charAt(0) || 'H'
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">{owner?.full_name || 'Host'}</p>
                                            <p className="text-sm text-gray-500">Kanelijo Verified</p>
                                        </div>
                                    </div>

                                    <div className="pt-4">
                                        <ContactOwnerButton 
                                            roomId={library.id}
                                            ownerId={library.owner_id}
                                            isLoggedIn={!!user}
                                            ownerName={owner?.full_name || 'Owner'}
                                            ownerPhone={owner?.phone || ''}
                                        />
                                        <p className="text-center text-xs text-gray-400 mt-3 font-medium">
                                            Kanelijo guarantees authentic local listings.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Trust Banner */}
                            <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-2xl text-center text-white">
                                <ShieldCheck className="w-8 h-8 mx-auto mb-3 text-[#F0994E]" />
                                <h4 className="font-bold mb-2">Kanelijo Protection</h4>
                                <p className="text-xs text-gray-300 font-medium leading-relaxed">
                                    We verify library details, but always visit in person before paying. We never charge brokerage.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
