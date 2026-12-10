import { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import {
    MapPin,
    Phone,
    MessageCircle,
    Home,
    ShieldCheck,
    IndianRupee,
    Store,
    Map as MapIcon,
    CheckCircle2,
    Bed,
    ArrowLeft,
    Ruler,
    Compass,
    Building2,
    Calendar,
    Sparkles,
    Eye,
    LandPlot
} from 'lucide-react'
import PropertyImageSlider from '@/components/properties/PropertyImageSlider'
import SharePropertyButton from '@/components/properties/SharePropertyButton'

export const revalidate = 60

interface Props {
    params: { id: string }
}

function formatPrice(price: number): string {
    if (price >= 10000000) return `${(price / 10000000).toFixed(2).replace(/\.?0+$/, '')} Crore`
    if (price >= 100000) return `${(price / 100000).toFixed(2).replace(/\.?0+$/, '')} Lakh`
    if (price >= 1000) return `${(price / 1000).toFixed(1).replace(/\.?0+$/, '')}K`
    return price.toLocaleString('en-IN')
}

function getTypeEmoji(type: string): string {
    switch (type) {
        case 'home': return '🏠'
        case 'plot': return '🏗️'
        case 'hall': return '🏢'
        default: return '🏠'
    }
}

function getTypeLabel(type: string): string {
    switch (type) {
        case 'home': return 'Home / Flat'
        case 'plot': return 'Plot / Land'
        case 'hall': return 'Commercial Shop / Hall'
        default: return type
    }
}

function getTypeIcon(type: string) {
    switch (type) {
        case 'home': return <Home className="w-3.5 h-3.5 text-[#FF9F0A]" aria-hidden="true" />
        case 'plot': return <LandPlot className="w-3.5 h-3.5 text-[#FF9F0A]" aria-hidden="true" />
        case 'hall': return <Store className="w-3.5 h-3.5 text-[#FF9F0A]" aria-hidden="true" />
        default: return <Home className="w-3.5 h-3.5 text-[#FF9F0A]" aria-hidden="true" />
    }
}

function getPublicSupabase() {
    return createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { auth: { persistSession: false } }
    )
}

const getCachedProperty = unstable_cache(
    async (id: string) => {
        const supabase = getPublicSupabase()
        const { data, error } = await supabase
            .from('properties')
            .select('*')
            .eq('id', id)
            .single()
        if (error || !data) return null
        return data
    },
    ['property-detail-by-id'],
    { revalidate: 60, tags: ['properties'] }
)

// In-memory per-request memoization shared across generateMetadata and PropertyDetailPage
const getMemoizedProperty = cache(async (id: string) => {
    return await getCachedProperty(id)
})

const getCachedSimilarProperties = unstable_cache(
    async (propertyType: string, currentId: string) => {
        const supabase = getPublicSupabase()
        const { data } = await supabase
            .from('properties')
            .select('*')
            .eq('status', 'active')
            .eq('property_type', propertyType)
            .neq('id', currentId)
            .limit(3)
        return data || []
    },
    ['property-similar-by-type'],
    { revalidate: 60, tags: ['properties'] }
)

export async function generateStaticParams() {
    try {
        const supabase = getPublicSupabase()
        const { data: properties } = await supabase
            .from('properties')
            .select('id')
            .eq('status', 'active')
            .order('created_at', { ascending: false })
            .limit(30)
        return (properties || []).map((p) => ({ id: p.id }))
    } catch {
        return []
    }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const property = await getMemoizedProperty(params.id)

    if (!property) return { title: 'Property Not Found — Kanelijo' }

    const typeLabel = getTypeLabel(property.property_type)
    const title = `${property.title} — ${typeLabel} for ${property.listing_type === 'sale' ? 'Sale' : 'Rent'} in ${property.city} | Kanelijo`

    return {
        title,
        description: property.description?.slice(0, 160) || `Verified ${property.property_type} in ${property.city} on Kanelijo with zero brokerage.`,
        openGraph: {
            title,
            description: property.description?.slice(0, 160),
            images: property.images && property.images.length > 0 ? [property.images[0]] : ['https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'],
        }
    }
}

export default async function PropertyDetailPage({ params }: Props) {
    const property = await getMemoizedProperty(params.id)
    if (!property) notFound()

    // Safe view count increment (catches error silently so viewer isn't blocked by RLS)
    Promise.resolve().then(() => { const sb = getPublicSupabase(); void sb.from('properties').update({ views: (property.views || 0) + 1 }).eq('id', property.id).then(() => {}, () => {}); })

    // Extract area & unit based on property type
    let areaVal: number | null = null
    let areaUnit = 'Sq Ft'

    if (property.property_type === 'home') {
        areaVal = property.metadata?.total_area ? parseFloat(property.metadata.total_area) : null
        areaUnit = property.metadata?.area_unit || 'Sq Ft'
    } else if (property.property_type === 'plot') {
        areaVal = property.metadata?.area ? parseFloat(property.metadata.area) : null
        areaUnit = property.metadata?.area_unit || 'Gaj'
    } else if (property.property_type === 'hall') {
        areaVal = property.metadata?.carpet_area ? parseFloat(property.metadata.carpet_area) : null
        areaUnit = property.metadata?.area_unit || 'Sq Ft'
    }

    // Rate calculation (price per unit)
    const ratePerUnit = areaVal && areaVal > 0 && property.price > 0
        ? Math.round(property.price / areaVal)
        : null

    const similarProps = await getCachedSimilarProperties(property.property_type, property.id)

    // JSON-LD Structured Data
    const schemaOrgJSONLD = {
        '@context': 'https://schema.org',
        '@type': property.property_type === 'home' ? 'SingleFamilyResidence' : property.property_type === 'hall' ? 'CommercialEvent' : 'Landform',
        name: property.title,
        description: property.description,
        address: {
            '@type': 'PostalAddress',
            addressLocality: property.city,
            streetAddress: property.address,
            addressCountry: 'IN'
        },
        image: property.images || [],
        url: `https://kanelijo.com/properties/${property.id}`,
    }

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] pb-36 lg:pb-24 text-[var(--text-primary)]">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrgJSONLD) }} />

            {/* ── Sticky Top Navigation ────────────────────────────────────── */}
            <div className="bg-[var(--bg-glass)] backdrop-blur-2xl border-b border-[var(--border-subtle)] sticky top-[calc(4rem+env(safe-area-inset-top,0px))] z-30">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
                    <Link
                        prefetch={true}
                        href="/properties"
                        className="flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold text-xs uppercase tracking-wider transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" /> All Properties
                    </Link>
                    <SharePropertyButton title={property.title} />
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">

                {/* ── Image Gallery / Slider ──────────────────────────────── */}
                <div className="mb-6">
                    {property.images && property.images.length > 0 ? (
                        <PropertyImageSlider images={property.images} title={property.title} />
                    ) : (
                        <div className="aspect-video bg-[var(--bg-surface)] rounded-[24px] flex items-center justify-center border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                            <Home className="w-16 h-16 text-[var(--text-secondary)] opacity-30" />
                        </div>
                    )}
                </div>

                {/* ── Main Two-Column Layout ──────────────────────────────── */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* ── Left Column: Specs, Details & Location (2 Cols) ─── */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* Property Header Info */}
                        <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 sm:p-7 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                            {/* Badges */}
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                                <span className="bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
                                    {getTypeIcon(property.property_type)}
                                    <span>{getTypeLabel(property.property_type)}</span>
                                </span>
                                <span className={`text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full border ${
                                    property.listing_type === 'sale'
                                        ? 'bg-[#FF9F0A]/15 text-[#FF6B4A] border-[#FF9F0A]/30'
                                        : 'bg-[#30D158]/15 text-[#30D158] border-[#30D158]/30'
                                }`}>
                                    For {property.listing_type === 'sale' ? 'Sale' : 'Rent'}
                                </span>
                                <span className="text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] px-3 py-1 rounded-full flex items-center gap-1">
                                    <MapPin className="w-3.5 h-3.5 text-[#FF9F0A]" /> {property.city}
                                </span>
                                {property.views > 0 && (
                                    <span className="text-xs text-[var(--text-secondary)] font-medium ml-auto flex items-center gap-1 tabular-nums">
                                        <Eye className="w-3.5 h-3.5" /> {property.views} views
                                    </span>
                                )}
                            </div>

                            {/* Title */}
                            <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] leading-tight mb-3">
                                {property.title}
                            </h1>

                            {/* Address */}
                            <p className="text-sm text-[var(--text-secondary)] font-medium flex items-center gap-1.5 mb-6">
                                <MapPin className="w-4 h-4 text-[#FF9F0A] flex-shrink-0" />
                                <span>{property.address}, {property.city}</span>
                            </p>

                            {/* ── KEY FOCUS: Area Measurement & Rate Card ─── */}
                            <div className="p-4 sm:p-5 rounded-2xl bg-[#FF9F0A]/10 border border-[#FF9F0A]/25 flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1 flex items-center gap-1">
                                        <Ruler className="w-3.5 h-3.5 text-[#FF9F0A]" /> Measured Area
                                    </p>
                                    <p className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">
                                        {areaVal ? `${Number(areaVal).toLocaleString('en-IN')} ${areaUnit}` : 'Area on request'}
                                    </p>
                                </div>

                                {ratePerUnit && (
                                    <div className="text-left sm:text-right border-t sm:border-t-0 sm:border-l border-[#FF9F0A]/25 pt-3 sm:pt-0 sm:pl-5">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                                            Calculated Rate
                                        </p>
                                        <p className="text-lg sm:text-xl font-semibold text-[#FF6B4A] tabular-nums">
                                            ₹{ratePerUnit.toLocaleString('en-IN')} <span className="text-xs font-medium text-[var(--text-secondary)]">/ {areaUnit}</span>
                                        </p>
                                    </div>
                                )}

                                <div className="text-left sm:text-right border-t sm:border-t-0 sm:border-l border-[#FF9F0A]/25 pt-3 sm:pt-0 sm:pl-5">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                                        {property.listing_type === 'sale' ? 'Total Price' : 'Monthly Rent'}
                                    </p>
                                    <p className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">
                                        ₹{property.price.toLocaleString('en-IN')}
                                        {property.listing_type === 'rent' && <span className="text-xs text-[var(--text-secondary)] font-medium ml-1">/mo</span>}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* ── Detailed Specs Grid ─────────────────────────── */}
                        <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 sm:p-7 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                            <h2 className="text-base font-semibold tracking-[-0.01em] uppercase text-[var(--text-primary)] mb-5 flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-[#FF9F0A]" /> Property Specifications
                            </h2>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-5 gap-x-4">
                                {/* Common Status */}
                                <div>
                                    <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Status</p>
                                    <p className="font-semibold text-[var(--text-primary)] capitalize flex items-center gap-1.5 text-sm">
                                        <CheckCircle2 className="w-4 h-4 text-[#30D158]" /> {property.status}
                                    </p>
                                </div>

                                {/* Area */}
                                {areaVal && (
                                    <div>
                                        <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Total Area</p>
                                        <p className="font-semibold text-[var(--text-primary)] text-sm tabular-nums">{areaVal} {areaUnit}</p>
                                    </div>
                                )}

                                {/* HOME SPECS */}
                                {property.property_type === 'home' && (
                                    <>
                                        {property.metadata?.bhk_type && (
                                            <div>
                                                <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Configuration</p>
                                                <p className="font-semibold text-[var(--text-primary)] text-sm flex items-center gap-1.5 tabular-nums">
                                                    <Bed className="w-4 h-4 text-[#FF9F0A]" /> {property.metadata.bhk_type}
                                                </p>
                                            </div>
                                        )}
                                        {property.metadata?.furnishing && (
                                            <div>
                                                <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Furnishing</p>
                                                <p className="font-semibold text-[var(--text-primary)] text-sm">{property.metadata.furnishing}</p>
                                            </div>
                                        )}
                                        {property.metadata?.floor_number && (
                                            <div>
                                                <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Floor</p>
                                                <p className="font-semibold text-[var(--text-primary)] text-sm tabular-nums">
                                                    {property.metadata.floor_number} of {property.metadata.total_floors || 'Total'}
                                                </p>
                                            </div>
                                        )}
                                        <div>
                                            <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Parking</p>
                                            <p className="font-semibold text-[var(--text-primary)] text-sm">{property.metadata?.parking ? 'Yes (Reserved)' : 'No'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Ready to Move?</p>
                                            <p className="font-semibold text-[var(--text-primary)] text-sm">{property.metadata?.ready_to_move ? 'Yes, Immediate' : 'Under Construction'}</p>
                                        </div>
                                    </>
                                )}

                                {/* PLOT SPECS */}
                                {property.property_type === 'plot' && (
                                    <>
                                        {property.metadata?.length && property.metadata?.width && (
                                            <div>
                                                <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Dimensions</p>
                                                <p className="font-semibold text-[var(--text-primary)] text-sm tabular-nums">{property.metadata.length} × {property.metadata.width} ft</p>
                                            </div>
                                        )}
                                        {property.metadata?.facing && (
                                            <div>
                                                <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Facing</p>
                                                <p className="font-semibold text-[var(--text-primary)] text-sm flex items-center gap-1.5">
                                                    <Compass className="w-4 h-4 text-[#FF9F0A]" /> {property.metadata.facing}
                                                </p>
                                            </div>
                                        )}
                                        <div>
                                            <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Boundary Wall</p>
                                            <p className="font-semibold text-[var(--text-primary)] text-sm">{property.metadata?.boundary_wall ? 'Constructed' : 'Open'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Corner Plot?</p>
                                            <p className="font-semibold text-[var(--text-primary)] text-sm">{property.metadata?.corner_plot ? 'Yes (2-side road)' : 'Standard'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Authority Approval</p>
                                            <p className="font-semibold text-[var(--text-primary)] text-sm">{property.metadata?.authority_approved ? 'T&CP / RERA Approved' : 'Unapproved'}</p>
                                        </div>
                                    </>
                                )}

                                {/* HALL SPECS */}
                                {property.property_type === 'hall' && (
                                    <>
                                        {property.metadata?.washrooms && (
                                            <div>
                                                <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Washrooms</p>
                                                <p className="font-semibold text-[var(--text-primary)] text-sm tabular-nums">{property.metadata.washrooms}</p>
                                            </div>
                                        )}
                                        {property.metadata?.ideal_for && (
                                            <div>
                                                <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Ideal For</p>
                                                <p className="font-semibold text-[var(--text-primary)] text-sm">{property.metadata.ideal_for}</p>
                                            </div>
                                        )}
                                        <div>
                                            <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider mb-1">Power Backup</p>
                                            <p className="font-semibold text-[var(--text-primary)] text-sm">{property.metadata?.power_backup ? 'Available' : 'No'}</p>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Description */}
                        <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 sm:p-7 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                            <h2 className="text-base font-semibold tracking-[-0.01em] uppercase text-[var(--text-primary)] mb-4">
                                About this Property
                            </h2>
                            <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                                {property.description || 'No additional description provided.'}
                            </p>
                        </div>

                        {/* Location / Map section */}
                        {property.latitude && property.longitude && (
                            <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 sm:p-7 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                                <h2 className="text-base font-semibold tracking-[-0.01em] uppercase text-[var(--text-primary)] mb-3 flex items-center gap-1.5">
                                    <MapPin className="w-4 h-4 text-[#FF9F0A]" /> Location &amp; Directions
                                </h2>
                                <p className="text-sm text-[var(--text-secondary)] mb-4 font-medium">{property.address}, {property.city}</p>
                                <a
                                    href={`https://www.google.com/maps/search/?api=1&query=${property.latitude},${property.longitude}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[#FF9F0A]/40 text-[var(--text-primary)] text-xs font-semibold transition-all"
                                >
                                    Open in Google Maps ↗
                                </a>
                            </div>
                        )}

                        {/* ── Similar Properties Row ──────────────────────── */}
                        {similarProps && similarProps.length > 0 && (
                            <div className="pt-4">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-base font-semibold tracking-[-0.01em] uppercase text-[var(--text-primary)]">
                                        Similar {getTypeLabel(property.property_type)}s
                                    </h3>
                                    <Link prefetch={true} href={`/properties?type=${property.property_type}`} className="text-xs font-semibold text-[#FF6B4A] hover:underline">
                                        View all →
                                    </Link>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    {similarProps.map((sim) => (
                                        <Link
                                            key={sim.id}
                                            prefetch={true}
                                            href={`/properties/${sim.id}`}
                                            className="group bg-[var(--bg-surface)] rounded-xl overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] hover:border-[rgba(255,159,10,0.34)] transition-all flex flex-col"
                                        >
                                            <div className="aspect-[4/3] bg-[var(--bg-canvas)] overflow-hidden relative">
                                                <img
                                                    src={sim.images?.[0] || '/images/default_room.png'}
                                                    alt={sim.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                />
                                                <span className="absolute top-2.5 right-2.5 bg-[#1D1D1F]/85 text-[#F5F5F7] backdrop-blur-md text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full">
                                                    For {sim.listing_type}
                                                </span>
                                            </div>
                                            <div className="p-3.5 flex-1 flex flex-col">
                                                <p className="text-[11px] text-[var(--text-secondary)] font-medium mb-1 flex items-center gap-1">
                                                    <MapPin className="w-3 h-3 text-[#FF9F0A]" aria-hidden="true" />
                                                    <span>{sim.city}</span>
                                                </p>
                                                <h4 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] text-xs line-clamp-1 group-hover:text-[#FF6B4A] transition-colors mb-2">
                                                    {sim.title}
                                                </h4>
                                                <p className="mt-auto text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                                                    ₹{formatPrice(sim.price)}
                                                    {sim.listing_type === 'rent' && <span className="text-[10px] text-[var(--text-secondary)] font-medium ml-1">/mo</span>}
                                                </p>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Right Column: Sticky Contact Card (Desktop) ─────── */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-4">
                            <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                                    {property.listing_type === 'sale' ? 'Asking Price' : 'Monthly Rent'}
                                </p>
                                <div className="flex items-baseline gap-1.5 mb-2">
                                    <span className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] tabular-nums">
                                        ₹{formatPrice(property.price)}
                                    </span>
                                    {property.listing_type === 'rent' && <span className="text-xs text-[var(--text-secondary)] font-medium">/month</span>}
                                </div>

                                {ratePerUnit && (
                                    <p className="text-xs font-semibold text-[#FF6B4A] mb-5 tabular-nums">
                                        ≈ ₹{ratePerUnit.toLocaleString('en-IN')} per {areaUnit}
                                    </p>
                                )}

                                <div className="h-px bg-[var(--border-subtle)] w-full mb-5" />

                                {/* Verified Owner Box */}
                                <div className="flex items-center gap-3.5 mb-5 bg-[var(--bg-canvas)] p-3.5 rounded-xl border border-[var(--border-subtle)]">
                                    <div className="w-11 h-11 bg-[#FF9F0A]/15 border border-[#FF9F0A]/25 rounded-full flex items-center justify-center text-[#FF6B4A] font-semibold text-lg shrink-0">
                                        {property.contact_name?.charAt(0).toUpperCase() || 'O'}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-[var(--text-primary)] text-sm leading-tight truncate">{property.contact_name}</p>
                                        <p className="text-[11px] text-[#30D158] font-semibold flex items-center gap-1 mt-0.5">
                                            <ShieldCheck className="w-3.5 h-3.5 text-[#30D158]" /> Verified Owner
                                        </p>
                                    </div>
                                </div>

                                {/* Call & WhatsApp CTAs */}
                                <div className="space-y-2.5">
                                    <a
                                        href={`tel:${property.contact_phone}`}
                                        className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white py-3.5 rounded-full font-medium tracking-[-0.01em] text-sm shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] transition-all tabular-nums"
                                    >
                                        <Phone className="w-4 h-4" /> Call {property.contact_phone}
                                    </a>

                                    {property.contact_whatsapp && (
                                        <a
                                            href={`https://wa.me/91${property.contact_whatsapp}?text=${encodeURIComponent(`Hi, I am interested in your ${property.property_type} listing on Kanelijo: ${property.title}`)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center justify-center gap-2 w-full bg-[#30D158]/15 hover:bg-[#30D158]/25 text-[#30D158] border border-[#30D158]/30 py-3.5 rounded-full font-medium tracking-[-0.01em] text-sm transition-all"
                                        >
                                            <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
                                        </a>
                                    )}
                                </div>

                                <p className="text-[11px] text-[var(--text-secondary)] text-center font-medium mt-4">
                                    Zero brokerage · Contact directly with owner
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Mobile Sticky Contact Bar (Fixed Bottom) ─────────────────── */}
            <div className="fixed bottom-[calc(60px+env(safe-area-inset-bottom,0px))] md:bottom-0 left-0 right-0 z-40 lg:hidden bg-[var(--bg-surface-elevated)] backdrop-blur-2xl border-t border-[var(--border-subtle)] px-4 py-3 shadow-[var(--shadow-glass)] flex items-center gap-3">
                <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-semibold uppercase text-[var(--text-secondary)] tracking-wider">
                        {property.listing_type === 'sale' ? 'Price' : 'Rent'}
                    </p>
                    <p className="text-lg font-semibold text-[var(--text-primary)] truncate tabular-nums">
                        ₹{formatPrice(property.price)}
                    </p>
                </div>

                <a
                    href={`tel:${property.contact_phone}`}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white font-medium text-xs shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)]"
                >
                    <Phone className="w-3.5 h-3.5" /> Call
                </a>

                {property.contact_whatsapp && (
                    <a
                        href={`https://wa.me/91${property.contact_whatsapp}?text=${encodeURIComponent(`Hi, I am interested in your ${property.property_type} listing on Kanelijo: ${property.title}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#30D158] text-white font-medium text-xs shadow-sm"
                    >
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                )}
            </div>
        </div>
    )
}
