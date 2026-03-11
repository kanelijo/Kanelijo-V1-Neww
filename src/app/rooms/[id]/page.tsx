import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { MapPin, Phone, IndianRupee, Shield, CheckCircle2, User } from 'lucide-react'
import LikeButton from '@/components/rooms/LikeButton'
import Link from 'next/link'

export default async function RoomDetailsPage({ params }: { params: { id: string } }) {
    const supabase = createClient()
    
    // 1. Fetch Room Data with Owner Profile
    const { data: room, error } = await supabase
        .from('rooms')
        .select('*, profiles(full_name, phone)')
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

    const defaultImage = "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=2070&auto=format&fit=crop"
    const images = room.images && room.images.length > 0 ? room.images : [defaultImage]

    return (
        <div className="bg-gray-50 min-h-screen pb-24 pt-24 font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Back Button */}
                <div className="mb-6">
                    <Link href="/rooms" className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-2">
                        &larr; Back to Search
                    </Link>
                </div>

                {/* Hero / Header Section */}
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 mb-8 relative">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 relative">
                        <div className="flex-1">
                            <div className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-full mb-4 uppercase tracking-wide">
                                {room.room_type}
                            </div>
                            <h1 className="text-3xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight leading-tight">
                                {room.title}
                            </h1>
                            <div className="flex items-center text-gray-600 font-medium gap-2">
                                <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                <span>{room.landmark ? `${room.landmark}, ${room.address}` : room.address}</span>
                            </div>
                        </div>
                        
                        <div className="flex flex-col items-start md:items-end justify-start min-w-[200px]">
                            <div className="absolute top-0 right-0 md:relative">
                                {/* Using custom className to override the absolute positioning from original LikeButton */}
                                <div className="absolute top-2 right-2 md:top-auto md:right-auto md:relative scale-125 z-10 transition-transform origin-top-right">
                                     <LikeButton roomId={room.id} initialIsSaved={initialIsSaved} className="relative" />
                                </div>
                            </div>
                            <div className="text-4xl font-black text-gray-900 text-left md:text-right mt-12 md:mt-2">
                                <span className="text-xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center">
                                    <IndianRupee className="w-6 h-6 md:w-8 md:h-8 mr-1 text-blue-600" />
                                    {room.rent_monthly}
                                </span>
                                <span className="text-sm font-medium text-gray-500 line-through">/ month</span>
                            </div>
                            <p className="text-xs text-green-600 font-bold mt-2 bg-green-50 px-2 py-1 rounded">No Brokerage</p>
                        </div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Column (Images, Desc, Amenities) */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Image Gallery */}
                        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 p-2">
                             <div className="aspect-[16/9] w-full relative rounded-2xl overflow-hidden mb-2">
                                <Image 
                                    src={images[0]} 
                                    alt="Room Main Image" 
                                    fill 
                                    className="object-cover" 
                                />
                             </div>
                             {images.length > 1 && (
                                 <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                     {images.slice(1, 5).map((img: string, idx: number) => (
                                         <div key={idx} className="aspect-[4/3] relative rounded-xl overflow-hidden">
                                             <Image src={img} alt={`Room Image ${idx+2}`} fill className="object-cover hover:scale-105 transition-transform" />
                                         </div>
                                     ))}
                                 </div>
                             )}
                        </div>

                        {/* Description */}
                        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">About this Property</h2>
                            <p className="text-gray-600 leading-relaxed whitespace-pre-wrap text-lg">
                                {room.description || "No description provided by the owner."}
                            </p>
                        </div>

                        {/* Amenities */}
                        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Amenities Included</h2>
                            {room.amenities && room.amenities.length > 0 ? (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                    {room.amenities.map((amenity: string, idx: number) => (
                                        <div key={idx} className="flex items-center gap-3 text-gray-700 font-medium">
                                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                                            {amenity}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500">No specific amenities listed.</p>
                            )}
                        </div>
                        
                         {/* House Rules */}
                         {room.rules && (
                            <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">House Rules</h2>
                                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                                    {room.rules}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Right Column (Sidebar) */}
                    <div className="lg:col-span-1 space-y-6">
                        
                        {/* Owner Card */}
                        <div className="bg-white p-8 rounded-3xl shadow-sm border border-blue-100 sticky top-24">
                            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                                    <User className="w-8 h-8 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">
                                        {room.profiles?.full_name || "Verified Owner"}
                                    </h3>
                                    <div className="flex items-center text-sm text-gray-500 font-medium mt-1">
                                        <Shield className="w-4 h-4 text-green-500 mr-1" />
                                        Identity Verified
                                    </div>
                                </div>
                            </div>
                            
                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-gray-500">Security Deposit</span>
                                    <span className="font-bold text-gray-900">₹{room.security_deposit || 0}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-gray-500">Preferred Tenant</span>
                                    <span className="font-bold text-gray-900">{room.tenant_type}</span>
                                </div>
                            </div>

                            <a 
                                href={`tel:${room.profiles?.phone || ''}`}
                                className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 mb-4"
                            >
                                <Phone className="w-5 h-5" /> 
                                {user ? (room.profiles?.phone ? "Call Owner" : "Number Hidden") : "Log in to Call"}
                            </a>
                            
                            {!user && (
                                <p className="text-xs text-center text-gray-500 font-medium">
                                    You must be logged in to contact the owner.
                                </p>
                            )}
                            
                            <div className="bg-blue-50 p-4 rounded-xl mt-6">
                                <p className="text-xs text-blue-800 font-medium text-center">
                                    Kanelijo never charges brokerage. Contact owners directly!
                                </p>
                            </div>
                        </div>

                    </div>
                    
                </div>
            </div>
        </div>
    )
}
