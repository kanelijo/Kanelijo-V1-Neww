import { unstable_cache } from 'next/cache';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { Metadata } from 'next';
import Link from 'next/link';
import { Store } from 'lucide-react';
import ShopCard from '@/components/shops/ShopCard';

export const metadata: Metadata = {
    title: 'Best Stationery Shops & Student Supplies | Kanelijo',
    description: 'Discover top-rated stationery shops, student supplies, and essential stores near you. Compare prices, reviews & get directions. Listed free on Kanelijo.',
    keywords: ['stationery shop near me', 'student supplies', 'notebook shop near me', 'art supplies', 'student store', 'kanelijo shops'],
    alternates: { canonical: 'https://kanelijo.com/shops' },
    openGraph: {
        title: 'Best Stationery Shops | Kanelijo',
        description: 'Discover top-rated student supply stores. Compare prices & reviews.',
        images: ['https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'],
    }
}
import BackButton from '@/components/ui/BackButton';

export const revalidate = 300;

function getPublicSupabase() {
    return createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { auth: { persistSession: false } }
    );
}

const getCachedShops = unstable_cache(
    async () => {
        const supabase = getPublicSupabase();

        const [{ data: rawShops, error }, { data: ratingsData }] = await Promise.all([
            supabase.from('shops').select('*, profiles!owner_id(is_premium_shop)'),
            supabase.from('shop_ratings').select('shop_id, rating'),
        ]);

        if (error) throw error;

        return (rawShops || []).map(shop => {
            const matchingRatings = (ratingsData || []).filter(r => r.shop_id === shop.id);
            return {
                ...shop,
                total_reviews: matchingRatings.length,
                average_rating: matchingRatings.length > 0
                    ? matchingRatings.reduce((sum, r) => sum + r.rating, 0) / matchingRatings.length
                    : 0
            };
        }).sort((a, b) => {
            const aPremium = a.profiles?.is_premium_shop ? 1 : 0;
            const bPremium = b.profiles?.is_premium_shop ? 1 : 0;
            if (aPremium !== bPremium) return bPremium - aPremium;

            if (a.average_rating !== b.average_rating) {
                return b.average_rating - a.average_rating;
            }

            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });
    },
    ['shops-list'],
    { revalidate: 300, tags: ['shops'] }
);

export default async function ShopsPage() {
    let shops: any[] = [];
    let error: { message: string } | null = null;
    try {
        shops = await getCachedShops();
    } catch (err: any) {
        error = { message: err?.message || 'Unable to load shops.' };
    }
    // ItemList JSON-LD
    const shopListJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Stationery Shops & Student Supplies on Kanelijo',
        description: 'Top-rated student supply shops across India',
        numberOfItems: shops?.length || 0,
        itemListElement: (shops || []).slice(0, 20).map((shop, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `https://kanelijo.com/shops/${shop.id}`,
            name: shop.title,
            image: shop.images?.[0],
        })),
    };

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-24">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(shopListJsonLd) }} />

            {/* Editorial Header Band */}
            <div className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-6 pb-8 sm:pt-8 sm:pb-10 mb-8">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 left-1/2 h-[260px] w-[620px] -translate-x-1/2 rounded-full opacity-25 blur-[95px] dark:opacity-20"
                    style={{
                        background:
                            'radial-gradient(circle, rgba(255,159,10,0.45) 0%, rgba(255,107,74,0.28) 55%, transparent 100%)',
                    }}
                />
                <div className="relative z-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                    <div className="mb-4">
                        <BackButton label="Home" className="!static !bg-[var(--bg-canvas)] !border-[var(--border-subtle)] !text-[var(--text-primary)] hover:!border-[#FF9F0A]/50 hover:!text-[#FF6B4A] shadow-none rounded-full" />
                    </div>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FF6B4A] mb-2">
                                Student Essentials &amp; Supplies
                            </p>
                            <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] mb-2 flex items-center gap-3">
                                <Store className="w-8 h-8 sm:w-10 sm:h-10 text-[#FF9F0A]" aria-hidden="true" />
                                <span>Stationary &amp; <span className="mango-text-gradient">Essentials</span></span>
                            </h1>
                            <p className="text-[var(--text-secondary)] text-base sm:text-lg max-w-xl">
                                Top-rated Stationary Shops and Student Utilities near you.
                            </p>
                        </div>
                        <Link
                            href="/list-shop"
                            className="inline-flex shrink-0 items-center justify-center px-6 py-3 text-sm font-medium tracking-[-0.01em] text-white bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 rounded-full transition-all shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)]"
                        >
                            List Your Shop
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="mb-8">
                    <Link href="/premium-sponsor?type=shop">
                        <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] mango-iridescent-ring shadow-[var(--shadow-bento)] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-[rgba(255,159,10,0.4)] transition-all group cursor-pointer">
                            <div>
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FF6B4A] mb-1.5 inline-block">Business Growth</span>
                                <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-1">Supercharge your Shop Sales</h2>
                                <p className="text-[var(--text-secondary)] text-sm max-w-xl tabular-nums">Get Sponsored on Kanelijo. Just ₹29 lifetime to rank your shop at the top for hundreds of daily students.</p>
                            </div>
                            <div className="shrink-0">
                                <span className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white font-medium px-5 py-2.5 rounded-full text-sm shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] group-hover:brightness-105 transition-all">
                                    Upgrade to Premium
                                </span>
                            </div>
                        </div>
                    </Link>
                </div>

                {error && (
                    <div className="p-4 bg-[#FF375F]/10 text-[#FF375F] rounded-xl border border-[#FF375F]/30 font-medium text-sm mb-6">
                        Failed to load shops: {error.message}
                    </div>
                )}

                {!error && (!shops || shops.length === 0) ? (
                    <div className="text-center py-20 bg-[var(--bg-surface)] rounded-[24px] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] px-6">
                        <Store className="w-14 h-14 text-[#FF9F0A] opacity-60 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">No Shops Listed Yet</h3>
                        <p className="text-[var(--text-secondary)] text-sm max-w-sm mx-auto mb-6">Boost your student customer base by listing your local shop here.</p>
                        <Link href="/list-shop" className="inline-flex items-center justify-center bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] font-medium px-6 py-3 rounded-full hover:opacity-90 transition-all">
                            List Your Shop
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {shops?.map((shop) => (
                            <ShopCard
                                key={shop.id}
                                id={shop.id}
                                title={shop.title}
                                location={shop.landmark ? `${shop.landmark}, ${shop.address}` : shop.address}
                                shop_type={shop.shop_type}
                                price_range={shop.price_range}
                                imageUrl={shop.images?.[0] || ''}
                                images={shop.images}
                                is_premium={shop.profiles?.is_premium_shop}
                                average_rating={shop.average_rating}
                                total_reviews={shop.total_reviews}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
