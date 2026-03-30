import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { MapPin, BookOpen, Users, Wifi, Wind, Coffee, Zap, Info, ShieldCheck } from 'lucide-react'
import BackButton from '@/components/ui/BackButton'
import ReviewSection from '@/components/ui/ReviewSection'
import ContactOwnerButton from '@/components/rooms/ContactOwnerButton'

export const dynamic = 'force-dynamic'

const AMENITY_ICONS: Record<string, any> = {
    'WiFi': Wifi,
    'AC': Wind,
    'Water': Coffee,
    'Personal Desk': Zap,
    'Discussion Room': Users,
}

export default async function LibraryDetailPage({ params }: { params: { id: string } }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // 1. Fetch Library Details (Since we don't know if the library_ratings table is successfully created yet, 
    // we query 'libraries' directly to avoid a 500 error on the view if they haven't run the SQL).
    const { data: library, error } = await supabase
        .from('libraries')
        .select(`
            *,
            profiles!owner_id(full_name, phone, is_premium_library)
        `)
        .eq('id', params.id)
        .single()

    if (error || !library) {
        notFound()
    }

    const owner = library.profiles as any
    const images = library.images && library.images.length > 0 ? library.images : ['https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=2070&auto=format&fit=crop']

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            {/* Massive Hero Gallery */}
            <div className="relative h-[50vh] min-h-[400px] max-h-[600px] w-full bg-gray-900 overflow-hidden">
                <Image
                    src={images[0]}
                    alt={library.title}
                    fill
                    priority
                    className="object-cover opacity-70"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent" />
                <div className="absolute top-24 left-4 sm:left-8 z-20">
                    <BackButton label="Back to Libraries" />
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-32 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Content Column */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Title Card */}
                        <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-gray-200/50 border border-gray-100">
                            <div className="flex flex-wrap gap-2 mb-4">
                                <span className="bg-orange-50 text-orange-600 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-1.5 border border-orange-100">
                                    <BookOpen className="w-3.5 h-3.5" /> Library
                                </span>
                                {owner?.is_premium_library && (
                                    <span className="bg-yellow-400 text-gray-900 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-1 shadow-sm">
                                        <div className="w-1.5 h-1.5 bg-gray-900 rounded-full animate-bounce"></div> Sponsored
                                    </span>
                                )}
                            </div>
                            
                            <h1 className="text-3xl sm:text-5xl font-black text-gray-900 tracking-tight leading-tight mb-4">
                                {library.title}
                            </h1>
                            
                            <p className="flex items-center text-gray-500 font-medium text-lg mb-6">
                                <MapPin className="w-5 h-5 mr-2 text-gray-400" />
                                {library.landmark ? `${library.landmark}, ` : ''}{library.address}
                            </p>

                            <div className="flex flex-wrap gap-4 pt-6 border-t border-gray-100">
                                <div className="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100">
                                    <Users className="w-5 h-5 text-blue-500" />
                                    <div>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Capacity</p>
                                        <p className="text-gray-900 font-black">{library.seating_capacity} Seats</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100">
                                    <ShieldCheck className="w-5 h-5 text-green-500" />
                                    <div>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Verification</p>
                                        <p className="text-gray-900 font-black">Verified Host</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        {library.description && (
                            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
                                <h2 className="text-xl font-black text-gray-900 mb-4 flex items-center gap-2">
                                    <Info className="w-5 h-5 text-gray-400" /> About this Library
                                </h2>
                                <p className="text-gray-600 leading-relaxed max-w-3xl whitespace-pre-line">
                                    {library.description}
                                </p>
                            </div>
                        )}

                        {/* Amenities */}
                        {library.amenities && library.amenities.length > 0 && (
                            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
                                <h2 className="text-xl font-black text-gray-900 mb-6">Facilities & Amenities</h2>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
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

                        {/* Ratings & Reviews Engine */}
                        <ReviewSection 
                            entityId={library.id} 
                            entityType="library" 
                            currentUserId={user?.id}
                            ownerId={library.owner_id}
                        />
                    </div>

                    {/* Right Sticky Sidebar (Pricing & Action) */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-6">
                            <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-gray-200/50 border border-gray-100">
                                <div className="mb-6">
                                    <p className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-2">Monthly Fee</p>
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-5xl font-black text-gray-900 tracking-tighter">
                                            ₹{library.monthly_fee.toLocaleString('en-IN')}
                                        </span>
                                        <span className="text-gray-500 font-medium">/mo</span>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-6 border-t border-gray-100">
                                    <h3 className="font-bold text-gray-900">Owner Details</h3>
                                    <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
                                        <div className="w-12 h-12 bg-[#F0994E] rounded-xl flex items-center justify-center text-white font-black text-xl shadow-inner">
                                            {owner?.full_name?.charAt(0) || 'H'}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">{owner?.full_name || 'Host'}</p>
                                            <p className="text-sm text-gray-500">Kanelijo Verified</p>
                                        </div>
                                    </div>

                                    {/* Using ContactOwnerButton for WhatsApp Action */}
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
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}
