import { Suspense } from 'react'
import { Metadata } from 'next'
import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Phone, MessageCircle, Home, Calendar, ShieldCheck, Share2, IndianRupee, Store, Map as MapIcon, CheckCircle2, Bed, Bath, ArrowLeft } from 'lucide-react'

// Cache at the edge, revalidate every 60 seconds
export const revalidate = 60

interface Props {
    params: { id: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const supabase = createClient()
    const { data: property } = await supabase.from('properties').select('*').eq('id', params.id).single()

    if (!property) return { title: 'Property Not Found' }

    return {
        title: `${property.title} - ${property.property_type === 'home' ? 'Home' : property.property_type === 'plot' ? 'Plot' : 'Commercial Hall'} for ${property.listing_type} in ${property.city} | Kanelijo`,
        description: property.description.slice(0, 160) + '...',
        openGraph: {
            title: property.title,
            description: property.description.slice(0, 160) + '...',
            images: property.images && property.images.length > 0 ? [property.images[0]] : ['https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'],
        }
    }
}

export default async function PropertyDetailPage({ params }: Props) {
    const supabase = createClient()
    
    // Fetch property
    const { data: property, error } = await supabase.from('properties').select('*').eq('id', params.id).single()
    if (!property || error) notFound()

    // Increment views
    await supabase.from('properties').update({ views: property.views + 1 }).eq('id', property.id)

    // JSON-LD Schema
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
        <div className="min-h-screen bg-gray-50 pb-24">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrgJSONLD) }} />
            
            {/* Top Bar */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-30 pt-14">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link href="/properties" className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors">
                        <ArrowLeft className="w-5 h-5" /> Back to Properties
                    </Link>
                    <button className="p-2 text-gray-500 hover:text-[#E83A30] hover:bg-orange-50 rounded-full transition-colors">
                        <Share2 className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Column: Media & Details */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Image Gallery */}
                        <div className="bg-white rounded-3xl p-2 shadow-sm border border-gray-100">
                            {property.images && property.images.length > 0 ? (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                    <div className="col-span-2 md:col-span-4 aspect-video relative rounded-2xl overflow-hidden">
                                        <Image src={property.images[0]} alt="Main Image" fill className="object-cover" />
                                    </div>
                                    {property.images.slice(1, 5).map((img: string, i: number) => (
                                        <div key={i} className="aspect-square relative rounded-xl overflow-hidden">
                                            <Image src={img} alt={`Image ${i+1}`} fill className="object-cover" />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="aspect-video bg-gray-100 rounded-2xl flex items-center justify-center">
                                    <Home className="w-16 h-16 text-gray-300" />
                                </div>
                            )}
                        </div>

                        {/* Title & Core Info */}
                        <div>
                            <div className="flex flex-wrap gap-2 mb-4">
                                <span className="px-3 py-1 bg-orange-100 text-[#E83A30] text-sm font-bold rounded-full capitalize">{property.property_type}</span>
                                <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-bold rounded-full capitalize">For {property.listing_type}</span>
                                <span className="px-3 py-1 bg-gray-100 text-gray-600 text-sm font-bold rounded-full flex items-center gap-1"><MapPin className="w-4 h-4"/> {property.city}</span>
                            </div>
                            <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 leading-tight">{property.title}</h1>
                            <div className="flex items-center text-gray-500 font-medium mb-6">
                                <MapPin className="w-5 h-5 mr-1" />
                                {property.address}
                            </div>
                        </div>

                        {/* Overview / Metadata grid */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Overview</h2>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4">
                                {/* Common */}
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Status</p>
                                    <p className="font-bold text-gray-900 capitalize text-green-600 flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> {property.status}</p>
                                </div>
                                
                                {/* Home Specific */}
                                {property.property_type === 'home' && (
                                    <>
                                        <div><p className="text-sm text-gray-500 mb-1">BHK Type</p><p className="font-bold text-gray-900">{property.metadata?.bhk_type}</p></div>
                                        <div><p className="text-sm text-gray-500 mb-1">Area</p><p className="font-bold text-gray-900">{property.metadata?.total_area} sqft</p></div>
                                        <div><p className="text-sm text-gray-500 mb-1">Furnishing</p><p className="font-bold text-gray-900">{property.metadata?.furnishing}</p></div>
                                        <div><p className="text-sm text-gray-500 mb-1">Floor</p><p className="font-bold text-gray-900">{property.metadata?.floor_number} of {property.metadata?.total_floors}</p></div>
                                        <div><p className="text-sm text-gray-500 mb-1">Ready to Move</p><p className="font-bold text-gray-900">{property.metadata?.ready_to_move ? 'Yes' : 'No'}</p></div>
                                    </>
                                )}

                                {/* Plot Specific */}
                                {property.property_type === 'plot' && (
                                    <>
                                        <div><p className="text-sm text-gray-500 mb-1">Area</p><p className="font-bold text-gray-900">{property.metadata?.area} {property.metadata?.area_unit}</p></div>
                                        {property.metadata?.length && <div><p className="text-sm text-gray-500 mb-1">Dimensions</p><p className="font-bold text-gray-900">{property.metadata.length} x {property.metadata.width} ft</p></div>}
                                        <div><p className="text-sm text-gray-500 mb-1">Facing</p><p className="font-bold text-gray-900">{property.metadata?.facing || 'N/A'}</p></div>
                                        <div><p className="text-sm text-gray-500 mb-1">Boundary Wall</p><p className="font-bold text-gray-900">{property.metadata?.boundary_wall ? 'Yes' : 'No'}</p></div>
                                        <div><p className="text-sm text-gray-500 mb-1">Corner Plot</p><p className="font-bold text-gray-900">{property.metadata?.corner_plot ? 'Yes' : 'No'}</p></div>
                                        <div><p className="text-sm text-gray-500 mb-1">Authority Approved</p><p className="font-bold text-gray-900">{property.metadata?.authority_approved ? 'Yes' : 'No'}</p></div>
                                    </>
                                )}

                                {/* Hall Specific */}
                                {property.property_type === 'hall' && (
                                    <>
                                        <div><p className="text-sm text-gray-500 mb-1">Carpet Area</p><p className="font-bold text-gray-900">{property.metadata?.carpet_area} sqft</p></div>
                                        <div><p className="text-sm text-gray-500 mb-1">Washrooms</p><p className="font-bold text-gray-900">{property.metadata?.washrooms || 'N/A'}</p></div>
                                        <div><p className="text-sm text-gray-500 mb-1">Furnishing</p><p className="font-bold text-gray-900">{property.metadata?.furnishing || 'N/A'}</p></div>
                                        <div><p className="text-sm text-gray-500 mb-1">Power Backup</p><p className="font-bold text-gray-900">{property.metadata?.power_backup ? 'Yes' : 'No'}</p></div>
                                        {property.metadata?.lock_in_period && <div><p className="text-sm text-gray-500 mb-1">Lock-in Period</p><p className="font-bold text-gray-900">{property.metadata.lock_in_period} Months</p></div>}
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Description */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-4">Description</h2>
                            <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{property.description}</p>
                        </div>

                        {/* Amenities (Homes only) */}
                        {property.property_type === 'home' && property.metadata?.amenities?.length > 0 && (
                            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                                <h2 className="text-xl font-bold text-gray-900 mb-4">Amenities</h2>
                                <div className="flex flex-wrap gap-3">
                                    {property.metadata.amenities.map((amenity: string, i: number) => (
                                        <div key={i} className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-xl text-gray-700 font-medium text-sm border border-gray-100">
                                            <CheckCircle2 className="w-4 h-4 text-[#E83A30]"/> {amenity}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Pricing & Contact Sticky Card */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-6">
                            {/* Pricing Card */}
                            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                                <p className="text-gray-500 font-semibold mb-1 uppercase tracking-wider text-xs">
                                    {property.listing_type === 'sale' ? 'Selling Price' : 'Monthly Rent'}
                                </p>
                                <div className="flex items-end gap-1 mb-6">
                                    <span className="text-4xl font-black text-[#E83A30] flex items-center">
                                        <IndianRupee className="w-8 h-8" />
                                        {property.price.toLocaleString('en-IN')}
                                    </span>
                                    {property.listing_type === 'rent' && <span className="text-gray-500 font-medium mb-1">/month</span>}
                                </div>

                                <div className="h-px bg-gray-100 w-full mb-6"></div>

                                <h3 className="font-bold text-gray-900 mb-4">Contact Owner</h3>
                                
                                <div className="flex items-center gap-4 mb-6 bg-gray-50 p-4 rounded-2xl">
                                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-[#E83A30] font-bold text-xl">
                                        {property.contact_name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900">{property.contact_name}</p>
                                        <p className="text-xs text-gray-500 font-medium flex items-center gap-1 mt-0.5"><ShieldCheck className="w-3 h-3 text-green-500"/> Verified Owner</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <a href={`tel:${property.contact_phone}`} className="flex items-center justify-center gap-2 w-full bg-[#E83A30] hover:bg-[#d03326] text-white py-3.5 rounded-xl font-bold transition-all shadow-md">
                                        <Phone className="w-5 h-5" /> Call {property.contact_phone}
                                    </a>
                                    
                                    {property.contact_whatsapp && (
                                        <a href={`https://wa.me/91${property.contact_whatsapp}?text=Hi, I am interested in your ${property.property_type} listing on Kanelijo: ${property.title}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full bg-[#25D366] hover:bg-[#20bd5a] text-white py-3.5 rounded-xl font-bold transition-all shadow-md">
                                            <MessageCircle className="w-5 h-5" /> WhatsApp
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
