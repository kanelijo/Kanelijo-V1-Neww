import { Suspense } from 'react'
import { Metadata } from 'next'
import { createClient } from '@/utils/supabase/server'
import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Home, IndianRupee, Bed, Bath, Store, Map as MapIcon } from 'lucide-react'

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
    if (type === 'home') return <Home className="w-5 h-5 text-blue-500" />
    if (type === 'plot') return <MapIcon className="w-5 h-5 text-green-500" />
    if (type === 'hall') return <Store className="w-5 h-5 text-purple-500" />
    return <Home className="w-5 h-5 text-gray-500" />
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
        <div className="min-h-screen bg-gray-50 pb-24">
            {/* Hero Banner */}
            <div className="w-full border-b border-gray-200 mb-8 bg-white">
                <div className="relative w-full h-48 md:h-64 bg-gradient-to-br from-[#E83A30] via-[#d04535] to-[#F0994E] overflow-hidden">
                    {/* Decorative shapes */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
                    <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-white/5 rounded-full translate-y-1/2" />
                    <div className="absolute top-1/2 right-1/4 w-20 h-20 bg-white/10 rounded-full" />
                    {/* Bottom fade */}
                    <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent" />
                    {/* Heading */}
                    <div className="absolute inset-0 flex flex-col justify-end px-4 sm:px-6 lg:px-8 pb-8 max-w-7xl mx-auto z-10">
                        <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2 drop-shadow-sm">
                            Real Estate & Properties
                        </h1>
                        <p className="text-white/90 text-lg max-w-xl font-medium drop-shadow-sm">
                            Buy, sell, or rent Homes, Plots, and Commercial Halls directly from owners.
                        </p>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Basic Filters */}
                <div className="flex gap-3 overflow-x-auto pb-4 mb-6 hide-scrollbar">
                    <Link href="/properties" className={`px-5 py-2.5 rounded-full font-bold text-sm whitespace-nowrap transition-colors ${!type ? 'bg-[#E83A30] text-white' : 'bg-white border border-gray-200 text-gray-700'}`}>All Properties</Link>
                    <Link href="/properties?type=home" className={`px-5 py-2.5 rounded-full font-bold text-sm whitespace-nowrap transition-colors flex items-center gap-2 ${type === 'home' ? 'bg-[#E83A30] text-white' : 'bg-white border border-gray-200 text-gray-700'}`}><Home className="w-4 h-4"/> Homes</Link>
                    <Link href="/properties?type=plot" className={`px-5 py-2.5 rounded-full font-bold text-sm whitespace-nowrap transition-colors flex items-center gap-2 ${type === 'plot' ? 'bg-[#E83A30] text-white' : 'bg-white border border-gray-200 text-gray-700'}`}><MapIcon className="w-4 h-4"/> Plots</Link>
                    <Link href="/properties?type=hall" className={`px-5 py-2.5 rounded-full font-bold text-sm whitespace-nowrap transition-colors flex items-center gap-2 ${type === 'hall' ? 'bg-[#E83A30] text-white' : 'bg-white border border-gray-200 text-gray-700'}`}><Store className="w-4 h-4"/> Halls</Link>
                </div>

                {/* Grid */}
                {(!properties || properties.length === 0) ? (
                    <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 mt-8">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Home className="w-10 h-10 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No properties found</h3>
                        <p className="text-gray-500">Try adjusting your filters or be the first to list a property!</p>
                        <Link href="/list-property" className="inline-block mt-6 px-6 py-3 bg-[#E83A30] text-white font-bold rounded-xl hover:bg-[#d03326] transition-colors shadow-sm">List a Property</Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {properties.map(property => (
                            <Link key={property.id} href={`/properties/${property.id}`} className="group bg-white rounded-2xl overflow-hidden border border-gray-150/70 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
                                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                                    <Image
                                        src={property.images?.[0] || '/images/default_room.png'}
                                        alt={property.title}
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm">
                                        <PropertyIcon type={property.property_type} />
                                        <span className="capitalize text-gray-900">{property.property_type}</span>
                                    </div>
                                    <div className="absolute top-3 right-3 bg-[#E83A30] text-white px-3 py-1.5 rounded-xl font-bold text-xs shadow-sm uppercase tracking-wider">
                                        For {property.listing_type}
                                    </div>
                                </div>
                                <div className="p-5 flex-1 flex flex-col">
                                    <div className="flex items-center gap-1 text-gray-500 text-xs font-semibold mb-2 line-clamp-1">
                                        <MapPin className="w-3.5 h-3.5" />
                                        {property.city}
                                    </div>
                                    <h3 className="font-bold text-gray-900 text-lg mb-2 line-clamp-2 leading-tight group-hover:text-[#E83A30] transition-colors">
                                        {property.title}
                                    </h3>
                                    
                                    {/* Specs snippet */}
                                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-4 font-medium">
                                        {property.property_type === 'home' && property.metadata?.bhk_type && (
                                            <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md"><Bed className="w-4 h-4 text-gray-400"/>{property.metadata.bhk_type}</div>
                                        )}
                                        {property.property_type === 'home' && property.metadata?.total_area && (
                                            <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">{property.metadata.total_area} sqft</div>
                                        )}
                                        {property.property_type === 'plot' && property.metadata?.area && (
                                            <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">{property.metadata.area} {property.metadata.area_unit}</div>
                                        )}
                                        {property.property_type === 'hall' && property.metadata?.carpet_area && (
                                            <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">{property.metadata.carpet_area} sqft</div>
                                        )}
                                    </div>

                                    <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
                                        <div className="flex items-center text-[#E83A30] font-black text-xl">
                                            <IndianRupee className="w-5 h-5 -mr-0.5" />
                                            {property.price.toLocaleString('en-IN')}
                                            {property.listing_type === 'rent' && <span className="text-xs text-gray-500 font-semibold ml-1">/mo</span>}
                                        </div>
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
