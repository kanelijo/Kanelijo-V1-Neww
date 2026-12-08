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
            <div className="relative h-[46vh] min-h-[340px] max-h-[540px] w-full bg-[#0B0B0F] overflow-hidden">
                <Image
                    src={images[0]}
                    alt={shop.title}
                    fill
                    priority
                    className="object-cover opacity-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-canvas)] via-[#0B0B0F]/35 to-transparent" />
                <div className="absolute top-6 left-4 sm:left-8 z-20">
                    <BackButton label="Back to Shops" className="!static !bg-[var(--bg-surface-elevated)] !backdrop-blur-xl !border-[var(--border-glass)] !text-[var(--text-primary)] hover:!border-[#FF9F0A]/50 hover:!text-[#FF6B4A] rounded-full shadow-sm" />
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-28 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Content Column */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Title Card */}
                        <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 sm:p-8 shadow-[var(--shadow-bento)] border border-[var(--border-subtle)]">
                            <div className="flex flex-wrap gap-2 mb-4">
                                <span className="bg-[#FF9F0A]/15 text-[#FF6B4A] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 border border-[#FF9F0A]/30">
                                    <Store className="w-3.5 h-3.5" /> {shop.shop_type}
                                </span>
                                {owner?.is_premium_shop && (
                                    <span className="bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                                        Premium Shop
                                    </span>
                                )}
                            </div>
                            
                            <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] leading-tight mb-3">
                                {shop.title}
                            </h1>
                            
                            <p className="flex items-center text-[var(--text-secondary)] font-medium text-sm sm:text-base mb-6">
                                <MapPin className="w-4 h-4 mr-2 text-[#FF9F0A] shrink-0" />
                                <span>{shop.landmark ? `${shop.landmark}, ` : ''}{shop.address}</span>
                            </p>

                            <div className="flex flex-wrap gap-4 pt-6 border-t border-[var(--border-subtle)]">
                                <div className="flex items-center gap-3 bg-[var(--bg-canvas)] px-4 py-3 rounded-xl border border-[var(--border-subtle)]">
                                    <Tag className="w-5 h-5 text-[#AF52DE]" />
                                    <div>
                                        <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider">Pricing Category</p>
                                        <p className="text-[var(--text-primary)] font-semibold text-sm tabular-nums">{shop.price_range || "Standard"}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 bg-[var(--bg-canvas)] px-4 py-3 rounded-xl border border-[var(--border-subtle)]">
                                    <ShieldCheck className="w-5 h-5 text-[#30D158]" />
                                    <div>
                                        <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider">Verification</p>
                                        <p className="text-[var(--text-primary)] font-semibold text-sm">Verified Local Business</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        {shop.description && (
                            <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 sm:p-8 shadow-[var(--shadow-bento)] border border-[var(--border-subtle)]">
                                <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-4 flex items-center gap-2">
                                    <Info className="w-5 h-5 text-[#FF9F0A]" /> About this Shop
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
                        <div className="sticky top-24 space-y-6">
                            <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 sm:p-7 shadow-[var(--shadow-bento)] border border-[var(--border-subtle)]">
                                <div className="mb-6">
                                    <p className="text-[var(--text-secondary)] font-semibold uppercase tracking-wider text-[11px] mb-2">Kanelijo Trust Level</p>
                                    <div className="flex items-center gap-2.5">
                                        <ShieldCheck className="w-8 h-8 text-[#30D158]" />
                                        <span className="text-2xl font-semibold text-[var(--text-primary)] tracking-[-0.02em]">
                                            Excellent
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-6 border-t border-[var(--border-subtle)]">
                                    <h3 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)]">Shop Owner</h3>
                                    <div className="flex items-center gap-3.5 bg-[var(--bg-canvas)] p-3.5 rounded-xl border border-[var(--border-subtle)]">
                                        <div className="w-12 h-12 bg-[#FF9F0A]/15 border border-[#FF9F0A]/25 rounded-full flex items-center justify-center text-[#FF6B4A] font-semibold text-xl shrink-0">
                                            {owner?.full_name?.charAt(0) || 'S'}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-semibold text-[var(--text-primary)] text-sm truncate">{owner?.full_name || 'Host'}</p>
                                            <p className="text-xs text-[#30D158] font-medium">Business Verified</p>
                                        </div>
                                    </div>

                                    {/* Using ContactOwnerButton for WhatsApp Action */}
                                    <div className="pt-2">
                                        <ContactOwnerButton 
                                            roomId={shop.id}
                                            ownerId={shop.owner_id}
                                            isLoggedIn={!!user}
                                            ownerName={owner?.full_name || 'Owner'}
                                            ownerPhone={owner?.phone || ''}
                                        />
                                        <p className="text-center text-xs text-[var(--text-secondary)] mt-3 font-medium">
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
