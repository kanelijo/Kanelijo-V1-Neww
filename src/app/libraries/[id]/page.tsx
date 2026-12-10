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
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-24 pt-4 sm:pt-6">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(libraryJsonLd) }} />
            {/* Top Navigation Row */}
            <div className="px-4 sm:px-8 pb-4 max-w-7xl mx-auto">
                <BackButton label="Back to Libraries" className="!static !bg-[var(--bg-surface)] !border-[var(--border-subtle)] !text-[var(--text-primary)] hover:!border-[var(--border-strong)] rounded-full shadow-none" />
            </div>

            {/* Image Gallery */}
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
                <RoomDetailGallery images={images} />
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
                    
                    {/* Left Content — 2/3 */}
                    <div className="lg:col-span-2 space-y-6">
                        
                        {/* Header Section */}
                        <div className="bg-[var(--bg-surface)] rounded-2xl p-6 sm:p-7 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                            <div className="flex flex-wrap gap-2 mb-3">
                                <span className="bg-[#FAF0E9] dark:bg-[#231B16] text-[#B24B2B] dark:text-[#E07A5B] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 border border-[#D99B84]/45 dark:border-[#B24B2B]/35">
                                    <BookOpen className="w-3.5 h-3.5" /> Library
                                </span>
                                {owner?.is_premium_library && (
                                    <span className="bg-[#FBF6EA] dark:bg-[#221F18] text-[#9A6B16] dark:text-[#DEC07D] border border-[#DFC68E]/60 dark:border-[#9A6B16]/40 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                                        Sponsored
                                    </span>
                                )}
                            </div>
                            
                            <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] leading-tight mb-3">
                                {library.title}
                            </h1>
                            
                            <div className="flex flex-wrap items-center gap-4 text-[var(--text-secondary)]">
                                <p className="flex items-center font-medium text-sm sm:text-base">
                                    <MapPin className="w-4 h-4 mr-1.5 text-[#B24B2B] dark:text-[#E07A5B]" />
                                    {library.landmark ? `${library.landmark}, ` : ''}{library.address}
                                </p>
                                {avgRating && (
                                    <div className="flex items-center gap-1.5 bg-[#FBF6EA] dark:bg-[#221F18] px-3 py-1 rounded-full border border-[#DFC68E]/60 dark:border-[#9A6B16]/40 tabular-nums">
                                        <Star className="w-3.5 h-3.5 text-[#D9822B] fill-[#D9822B]" />
                                        <span className="font-semibold text-[var(--text-primary)] text-sm">{avgRating}</span>
                                        <span className="text-[var(--text-secondary)] text-xs font-medium">({totalReviews})</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick Stats Row */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div className="bg-[var(--bg-surface)] rounded-2xl p-4 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] text-center">
                                <Users className="w-5 h-5 text-[#B24B2B] dark:text-[#E07A5B] mx-auto mb-2" />
                                <p className="text-xl font-semibold text-[var(--text-primary)] tabular-nums">{library.seating_capacity}</p>
                                <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mt-0.5">Seats</p>
                            </div>
                            <div className="bg-[var(--bg-surface)] rounded-2xl p-4 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] text-center">
                                <IndianRupee className="w-5 h-5 text-[#4B6B46] dark:text-[#81A97B] mx-auto mb-2" />
                                <p className="text-xl font-semibold text-[var(--text-primary)] tabular-nums">₹{library.monthly_fee?.toLocaleString('en-IN')}</p>
                                <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mt-0.5">Per month</p>
                            </div>
                            <div className="bg-[var(--bg-surface)] rounded-2xl p-4 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] text-center">
                                <ShieldCheck className="w-5 h-5 text-[#4B6B46] dark:text-[#81A97B] mx-auto mb-2" />
                                <p className="text-xl font-semibold text-[var(--text-primary)]">Verified</p>
                                <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mt-0.5">Host</p>
                            </div>
                            <div className="bg-[var(--bg-surface)] rounded-2xl p-4 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] text-center">
                                <Clock className="w-5 h-5 text-[#B24B2B] dark:text-[#E07A5B] mx-auto mb-2" />
                                <p className="text-xl font-semibold text-[var(--text-primary)] tabular-nums">{library.opening_time || '6 AM'}</p>
                                <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mt-0.5">Opens</p>
                            </div>
                        </div>

                        {/* Description */}
                        {library.description && (
                            <div className="bg-[var(--bg-surface)] rounded-2xl p-6 sm:p-7 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                                <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-3 flex items-center gap-2">
                                    <Info className="w-5 h-5 text-[#B24B2B] dark:text-[#E07A5B]" /> About this library
                                </h2>
                                <p className="text-[var(--text-secondary)] leading-relaxed max-w-3xl whitespace-pre-line text-sm sm:text-base">
                                    {library.description}
                                </p>
                            </div>
                        )}

                        {/* Amenities */}
                        {library.amenities && library.amenities.length > 0 && (
                            <div className="bg-[var(--bg-surface)] rounded-2xl p-6 sm:p-7 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                                <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-4">Facilities</h2>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                    {library.amenities.map((amenity: string) => {
                                        const Icon = AMENITY_ICONS[amenity] || Zap
                                        return (
                                            <div key={amenity} className="flex items-center gap-2.5 bg-[var(--bg-canvas)] p-3 rounded-xl border border-[var(--border-subtle)]">
                                                <Icon className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B] shrink-0" />
                                                <span className="font-medium text-sm text-[var(--text-primary)]">{amenity}</span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}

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
                        <div className="sticky top-24 space-y-5">
                            {/* Pricing Card */}
                            <div className="bg-[var(--bg-surface)] rounded-2xl p-6 shadow-[var(--shadow-bento)] border border-[var(--border-subtle)]">
                                <p className="text-[var(--text-secondary)] font-semibold uppercase tracking-wider text-[11px] mb-1.5">Monthly fee</p>
                                <div className="flex items-baseline gap-1.5 mb-5">
                                    <span className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] tracking-[-0.03em] tabular-nums">
                                        ₹{library.monthly_fee?.toLocaleString('en-IN')}
                                    </span>
                                    <span className="text-[var(--text-secondary)] font-medium text-sm">/mo</span>
                                </div>

                                <div className="space-y-4 pt-5 border-t border-[var(--border-subtle)]">
                                    <h3 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] text-sm">Owner</h3>
                                    <div className="flex items-center gap-3.5 bg-[var(--bg-canvas)] p-3.5 rounded-xl border border-[var(--border-subtle)]">
                                        <div className="w-11 h-11 bg-[#FAF0E9] dark:bg-[#231B16] border border-[#D99B84]/45 dark:border-[#B24B2B]/35 rounded-full flex items-center justify-center text-[#B24B2B] dark:text-[#E07A5B] font-semibold text-lg overflow-hidden shrink-0">
                                            {owner?.profile_image ? (
                                                <img src={owner.profile_image} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                owner?.full_name?.charAt(0) || 'H'
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-semibold text-[var(--text-primary)] text-sm truncate">{owner?.full_name || 'Host'}</p>
                                            <p className="text-xs text-[#4B6B46] dark:text-[#81A97B] font-medium">Kanelijo Verified</p>
                                        </div>
                                    </div>

                                    <div className="pt-1">
                                        <ContactOwnerButton 
                                            roomId={library.id}
                                            ownerId={library.owner_id}
                                            isLoggedIn={!!user}
                                            ownerName={owner?.full_name || 'Owner'}
                                            ownerPhone={owner?.phone || ''}
                                        />
                                        <p className="text-center text-xs text-[var(--text-secondary)] mt-3">
                                            Direct contact · zero brokerage.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Trust Banner */}
                            <div className="bg-[var(--tint-sage)] border border-[#B5C8B2]/45 dark:border-[#4B6B46]/35 p-5 rounded-2xl text-center">
                                <ShieldCheck className="w-6 h-6 mx-auto mb-2.5 text-[#4B6B46] dark:text-[#81A97B]" />
                                <h4 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-1 text-sm">Visit before paying</h4>
                                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                    Inspect seating and facilities in person before paying fees.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
