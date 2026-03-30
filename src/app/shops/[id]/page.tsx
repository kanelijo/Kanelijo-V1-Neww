import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { MapPin, Store, Tag, Info, ShieldCheck } from 'lucide-react'
import BackButton from '@/components/ui/BackButton'
import ReviewSection from '@/components/ui/ReviewSection'
import ContactOwnerButton from '@/components/rooms/ContactOwnerButton'

export const dynamic = 'force-dynamic'

export default async function ShopDetailPage({ params }: { params: { id: string } }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Query 'shops' directly to avoid a 500 error on the view if they haven't run the SQL
    const { data: shop, error } = await supabase
        .from('shops')
        .select(`
            *,
            profiles!owner_id(full_name, phone, is_premium_shop)
        `)
        .eq('id', params.id)
        .single()

    if (error || !shop) {
        notFound()
    }

    const owner = shop.profiles as any
    const images = shop.images && shop.images.length > 0 ? shop.images : ['https://images.unsplash.com/photo-1604719312566-8912e9227c6a?q=80&w=2069&auto=format&fit=crop']

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            {/* Massive Hero Gallery */}
            <div className="relative h-[50vh] min-h-[400px] max-h-[600px] w-full bg-gray-900 overflow-hidden">
                <Image
                    src={images[0]}
                    alt={shop.title}
                    fill
                    priority
                    className="object-cover opacity-70"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent" />
                <div className="absolute top-24 left-4 sm:left-8 z-20">
                    <BackButton label="Back to Shops" />
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-32 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Content Column */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Title Card */}
                        <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-gray-200/50 border border-gray-100">
                            <div className="flex flex-wrap gap-2 mb-4">
                                <span className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-1.5 border border-red-100">
                                    <Store className="w-3.5 h-3.5" /> {shop.shop_type}
                                </span>
                                {owner?.is_premium_shop && (
                                    <span className="bg-yellow-400 text-gray-900 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-1 shadow-sm">
                                        <div className="w-1.5 h-1.5 bg-gray-900 rounded-full animate-bounce"></div> Premium Shop
                                    </span>
                                )}
                            </div>
                            
                            <h1 className="text-3xl sm:text-5xl font-black text-gray-900 tracking-tight leading-tight mb-4">
                                {shop.title}
                            </h1>
                            
                            <p className="flex items-center text-gray-500 font-medium text-lg mb-6">
                                <MapPin className="w-5 h-5 mr-2 text-gray-400" />
                                {shop.landmark ? `${shop.landmark}, ` : ''}{shop.address}
                            </p>

                            <div className="flex flex-wrap gap-4 pt-6 border-t border-gray-100">
                                <div className="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100">
                                    <Tag className="w-5 h-5 text-purple-500" />
                                    <div>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Pricing Category</p>
                                        <p className="text-gray-900 font-black">{shop.price_range || "Standard"}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100">
                                    <ShieldCheck className="w-5 h-5 text-green-500" />
                                    <div>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Verification</p>
                                        <p className="text-gray-900 font-black">Verified Local Business</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        {shop.description && (
                            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
                                <h2 className="text-xl font-black text-gray-900 mb-4 flex items-center gap-2">
                                    <Info className="w-5 h-5 text-gray-400" /> About this Shop
                                </h2>
                                <p className="text-gray-600 leading-relaxed max-w-3xl whitespace-pre-line">
                                    {shop.description}
                                </p>
                            </div>
                        )}

                        {/* Ratings & Reviews Engine */}
                        <ReviewSection 
                            entityId={shop.id} 
                            entityType="shop" 
                            currentUserId={user?.id}
                            ownerId={shop.owner_id}
                        />
                    </div>

                    {/* Right Sticky Sidebar (Pricing & Action) */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-6">
                            <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-gray-200/50 border border-gray-100">
                                <div className="mb-6">
                                    <p className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-2">Kanelijo Trust Level</p>
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck className="w-10 h-10 text-green-500" />
                                        <span className="text-2xl font-black text-gray-900 tracking-tighter">
                                            Excellent
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-6 border-t border-gray-100">
                                    <h3 className="font-bold text-gray-900">Shop Owner</h3>
                                    <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
                                        <div className="w-12 h-12 bg-[#E83A30] rounded-xl flex items-center justify-center text-white font-black text-xl shadow-inner">
                                            {owner?.full_name?.charAt(0) || 'S'}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">{owner?.full_name || 'Host'}</p>
                                            <p className="text-sm text-gray-500">Business Verified</p>
                                        </div>
                                    </div>

                                    {/* Using ContactOwnerButton for WhatsApp Action */}
                                    <div className="pt-4">
                                        <ContactOwnerButton 
                                            roomId={shop.id}
                                            ownerId={shop.owner_id}
                                            isLoggedIn={!!user}
                                            ownerName={owner?.full_name || 'Owner'}
                                            ownerPhone={owner?.phone || ''}
                                        />
                                        <p className="text-center text-xs text-gray-400 mt-3 font-medium">
                                            Always mention Kanelijo when contacting!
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
