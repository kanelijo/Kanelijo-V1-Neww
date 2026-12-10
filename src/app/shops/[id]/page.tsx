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
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-24">
            {/* Hero Gallery */}
            <div className="relative h-[44vh] min-h-[320px] max-h-[500px] w-full bg-[#141413] overflow-hidden">
                <Image
                    src={images[0]}
                    alt={shop.title}
                    fill
                    priority
                    className="object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-canvas)] via-[#141413]/30 to-transparent" />
                <div className="absolute top-6 left-4 sm:left-8 z-20">
                    <BackButton label="Back to Shops" className="!static !bg-[var(--bg-surface-elevated)] !backdrop-blur-xl !border-[var(--border-glass)] !text-[var(--text-primary)] hover:!border-[var(--border-strong)] rounded-full shadow-sm" />
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Content Column */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Title Card */}
                        <div className="bg-[var(--bg-surface)] rounded-2xl p-6 sm:p-7 shadow-[var(--shadow-bento)] border border-[var(--border-subtle)]">
                            <div className="flex flex-wrap gap-2 mb-4">
                                <span className="bg-[#FAF0E9] dark:bg-[#231B16] text-[#B24B2B] dark:text-[#E07A5B] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 border border-[#D99B84]/45 dark:border-[#B24B2B]/35">
                                    <Store className="w-3.5 h-3.5" /> {shop.shop_type}
                                </span>
                                {owner?.is_premium_shop && (
                                    <span className="bg-[#FBF6EA] dark:bg-[#221F18] text-[#9A6B16] dark:text-[#DEC07D] border border-[#DFC68E]/60 dark:border-[#9A6B16]/40 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                                        Sponsored
                                    </span>
                                )}
                            </div>
                            
                            <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] leading-tight mb-3">
                                {shop.title}
                            </h1>
                            
                            <p className="flex items-center text-[var(--text-secondary)] font-medium text-sm sm:text-base mb-6">
                                <MapPin className="w-4 h-4 mr-2 text-[#B24B2B] dark:text-[#E07A5B] shrink-0" />
                                <span>{shop.landmark ? `${shop.landmark}, ` : ''}{shop.address}</span>
                            </p>

                            <div className="flex flex-wrap gap-3 pt-5 border-t border-[var(--border-subtle)]">
                                <div className="flex items-center gap-3 bg-[var(--bg-canvas)] px-4 py-3 rounded-xl border border-[var(--border-subtle)]">
                                    <Tag className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B]" />
                                    <div>
                                        <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider">Pricing</p>
                                        <p className="text-[var(--text-primary)] font-semibold text-sm tabular-nums">{shop.price_range || "Standard"}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 bg-[var(--bg-canvas)] px-4 py-3 rounded-xl border border-[var(--border-subtle)]">
                                    <ShieldCheck className="w-4 h-4 text-[#4B6B46] dark:text-[#81A97B]" />
                                    <div>
                                        <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider">Status</p>
                                        <p className="text-[var(--text-primary)] font-semibold text-sm">Verified Local Shop</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        {shop.description && (
                            <div className="bg-[var(--bg-surface)] rounded-2xl p-6 sm:p-7 shadow-[var(--shadow-bento)] border border-[var(--border-subtle)]">
                                <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-3 flex items-center gap-2">
                                    <Info className="w-5 h-5 text-[#B24B2B] dark:text-[#E07A5B]" /> About this shop
                                </h2>
                                <p className="text-[var(--text-secondary)] leading-relaxed max-w-3xl whitespace-pre-line text-sm sm:text-base">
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
                        <div className="sticky top-24 space-y-5">
                            <div className="bg-[var(--bg-surface)] rounded-2xl p-6 shadow-[var(--shadow-bento)] border border-[var(--border-subtle)]">
                                <div className="mb-5">
                                    <p className="text-[var(--text-secondary)] font-semibold uppercase tracking-wider text-[11px] mb-1.5">Verification</p>
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck className="w-6 h-6 text-[#4B6B46] dark:text-[#81A97B]" />
                                        <span className="text-xl font-semibold text-[var(--text-primary)] tracking-[-0.02em]">
                                            Verified Shop
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-5 border-t border-[var(--border-subtle)]">
                                    <h3 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] text-sm">Shop owner</h3>
                                    <div className="flex items-center gap-3.5 bg-[var(--bg-canvas)] p-3.5 rounded-xl border border-[var(--border-subtle)]">
                                        <div className="w-11 h-11 bg-[#FAF0E9] dark:bg-[#231B16] border border-[#D99B84]/45 dark:border-[#B24B2B]/35 rounded-full flex items-center justify-center text-[#B24B2B] dark:text-[#E07A5B] font-semibold text-lg shrink-0">
                                            {owner?.full_name?.charAt(0) || 'S'}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-semibold text-[var(--text-primary)] text-sm truncate">{owner?.full_name || 'Host'}</p>
                                            <p className="text-xs text-[#4B6B46] dark:text-[#81A97B] font-medium">Business Verified</p>
                                        </div>
                                    </div>

                                    {/* Using ContactOwnerButton for WhatsApp Action */}
                                    <div className="pt-1">
                                        <ContactOwnerButton 
                                            roomId={shop.id}
                                            ownerId={shop.owner_id}
                                            isLoggedIn={!!user}
                                            ownerName={owner?.full_name || 'Owner'}
                                            ownerPhone={owner?.phone || ''}
                                        />
                                        <p className="text-center text-xs text-[var(--text-secondary)] mt-3">
                                            Direct contact with the shop owner.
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
