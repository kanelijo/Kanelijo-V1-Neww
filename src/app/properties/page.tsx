import { Metadata } from 'next'
import { createClient } from '@/utils/supabase/server'
import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Home, IndianRupee, Bed, Store, Map as MapIcon } from 'lucide-react'

export const revalidate = 60

export async function generateMetadata({ searchParams }: { searchParams: { city?: string } }): Promise<Metadata> {
    const city = searchParams.city || ''
    return {
        title: `Real Estate Properties in ${city} — Homes, Plots & Halls | Kanelijo`,
        description: `Find verified homes, apartments, plots, and commercial halls for sale or rent in ${city}. Buy or rent directly from owners on Kanelijo.`,
        keywords: [`homes for sale in ${city.toLowerCase()}`, `plots in ${city.toLowerCase()}`, `commercial halls for rent ${city.toLowerCase()}`, `real estate ${city.toLowerCase()}`, `buy house in ${city.toLowerCase()}`],
        alternates: { canonical: `https://kanelijo.com/properties${searchParams.city ? `?city=${city}` : ''}` }
    }
}

function PropertyIcon({ type }: { type: string }) {
    if (type === 'home') return <Home className="w-4 h-4 text-stone-700" />
    if (type === 'plot') return <MapIcon className="w-4 h-4 text-stone-700" />
    if (type === 'hall') return <Store className="w-4 h-4 text-stone-700" />
    return <Home className="w-4 h-4 text-stone-700" />
}

export default async function PropertiesPage({
    searchParams,
}: {
    searchParams: { [key: string]: string | string[] | undefined }
}) {
    const supabase = createClient()

    let query = supabase.from('properties').select('*').eq('status', 'active').order('created_at', { ascending: false })

    const type = searchParams.type as string
    const intent = searchParams.intent as string
    const city = searchParams.city as string

    if (type) query = query.eq('property_type', type)
    if (intent) query = query.eq('listing_type', intent)
    if (city) query = query.ilike('city', `%${city}%`)

    const { data: properties, error } = await query

    if (error) console.error("Error fetching properties:", error)

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#1A1A1A] pb-24 selection:bg-[#E86043] selection:text-white">
            
            {/* Editorial Header matching SecureBox design */}
            <div className="border-b border-stone-200/80 bg-[#FAF9F6] pt-12 pb-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <p className="text-xs font-black tracking-widest uppercase text-stone-500 mb-3">
                        REAL ESTATE & PROPERTIES
                    </p>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif tracking-tight text-[#111111] leading-tight font-normal mb-3">
                        Properties & Plots
                    </h1>
                    <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-2xl font-normal">
                        Buy, sell, or rent Homes, Plots, and Commercial Halls directly from verified owners. Zero brokerage fees.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                {/* Basic Filters — Pill style */}
                <div className="flex gap-2.5 overflow-x-auto pb-4 mb-8 hide-scrollbar">
                    <Link
                        href="/properties"
                        className={`px-5 py-2 rounded-full font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all border ${
                            !type ? 'bg-[#111111] border-[#111111] text-white shadow-2xs' : 'bg-white border-stone-200 text-stone-600 hover:text-black hover:bg-stone-50'
                        }`}
                    >
                        All Properties
                    </Link>
                    <Link
                        href="/properties?type=home"
                        className={`px-5 py-2 rounded-full font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all flex items-center gap-2 border ${
                            type === 'home' ? 'bg-[#111111] border-[#111111] text-white shadow-2xs' : 'bg-white border-stone-200 text-stone-600 hover:text-black hover:bg-stone-50'
                        }`}
                    >
                        <Home className="w-3.5 h-3.5"/> Homes
                    </Link>
                    <Link
                        href="/properties?type=plot"
                        className={`px-5 py-2 rounded-full font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all flex items-center gap-2 border ${
                            type === 'plot' ? 'bg-[#111111] border-[#111111] text-white shadow-2xs' : 'bg-white border-stone-200 text-stone-600 hover:text-black hover:bg-stone-50'
                        }`}
                    >
                        <MapIcon className="w-3.5 h-3.5"/> Plots
                    </Link>
                    <Link
                        href="/properties?type=hall"
                        className={`px-5 py-2 rounded-full font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all flex items-center gap-2 border ${
                            type === 'hall' ? 'bg-[#111111] border-[#111111] text-white shadow-2xs' : 'bg-white border-stone-200 text-stone-600 hover:text-black hover:bg-stone-50'
                        }`}
                    >
                        <Store className="w-3.5 h-3.5"/> Halls
                    </Link>
                </div>

                {/* Grid */}
                {(!properties || properties.length === 0) ? (
                    <div className="bg-white rounded-[32px] p-12 text-center border border-stone-200/80 shadow-xs max-w-xl mx-auto">
                        <div className="w-16 h-16 bg-[#FDECE7] text-[#D95338] rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Home className="w-8 h-8 stroke-[2.2]" />
                        </div>
                        <h3 className="text-xl font-serif text-[#111111] font-normal mb-2">No properties found</h3>
                        <p className="text-stone-500 text-sm mb-6">Try adjusting your filters or be the first to list a property!</p>
                        <Link
                            href="/list-property"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#111111] text-white font-bold text-xs uppercase tracking-wider hover:bg-black transition-all shadow-md"
                        >
                            List a Property Free
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {properties.map(property => (
                            <Link
                                key={property.id}
                                href={`/properties/${property.id}`}
                                className="group bg-white rounded-[32px] overflow-hidden border border-stone-200/80 shadow-xs hover:border-stone-300 hover:shadow-md transition-all duration-300 flex flex-col"
                            >
                                <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                                    <Image
                                        src={property.images?.[0] || '/images/default_room.png'}
                                        alt={property.title}
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5 shadow-2xs border border-stone-200/60 text-stone-800">
                                        <PropertyIcon type={property.property_type} />
                                        <span>{property.property_type}</span>
                                    </div>
                                    <div className="absolute top-3 right-3 bg-[#111111] text-white px-3 py-1 rounded-full font-black text-[10px] uppercase tracking-wider shadow-2xs">
                                        For {property.listing_type}
                                    </div>
                                </div>
                                <div className="p-5 flex-1 flex flex-col">
                                    <div className="flex items-center gap-1 text-stone-500 text-xs mb-2 line-clamp-1">
                                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                                        <span>{property.city}</span>
                                    </div>
                                    <h3 className="font-bold text-stone-900 text-base mb-2 line-clamp-2 leading-tight group-hover:text-[#D95338] transition-colors">
                                        {property.title}
                                    </h3>
                                    
                                    {/* Specs snippet */}
                                    <div className="flex items-center gap-2 text-xs text-stone-600 mb-4 font-medium flex-wrap">
                                        {property.property_type === 'home' && property.metadata?.bhk_type && (
                                            <div className="flex items-center gap-1 bg-stone-50 px-2.5 py-1 rounded-full border border-stone-200/60"><Bed className="w-3.5 h-3.5 text-stone-400"/>{property.metadata.bhk_type}</div>
                                        )}
                                        {property.property_type === 'home' && property.metadata?.total_area && (
                                            <div className="flex items-center gap-1 bg-stone-50 px-2.5 py-1 rounded-full border border-stone-200/60">{property.metadata.total_area} sqft</div>
                                        )}
                                        {property.property_type === 'plot' && property.metadata?.area && (
                                            <div className="flex items-center gap-1 bg-stone-50 px-2.5 py-1 rounded-full border border-stone-200/60">{property.metadata.area} {property.metadata.area_unit}</div>
                                        )}
                                        {property.property_type === 'hall' && property.metadata?.carpet_area && (
                                            <div className="flex items-center gap-1 bg-stone-50 px-2.5 py-1 rounded-full border border-stone-200/60">{property.metadata.carpet_area} sqft</div>
                                        )}
                                    </div>

                                    <div className="mt-auto pt-4 border-t border-stone-100 flex items-center justify-between">
                                        <div className="flex items-baseline text-[#111111] font-serif text-xl font-normal">
                                            <span>₹{property.price.toLocaleString('en-IN')}</span>
                                            {property.listing_type === 'rent' && <span className="text-xs font-sans text-stone-500 font-medium ml-1">/mo</span>}
                                        </div>
                                        <span className="rounded-full bg-stone-100 group-hover:bg-[#111111] group-hover:text-white text-stone-700 text-xs font-bold px-3 py-1 transition-all">
                                            Details
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
