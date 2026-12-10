import { createClient } from '@/utils/supabase/server';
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

export const dynamic = 'force-dynamic';

export default async function ShopsPage() {
    const supabase = createClient();

    // Fetch shops with owner premium status
    const { data: rawShops, error } = await supabase
        .from('shops')
        .select('*, profiles!owner_id(is_premium_shop)');

    // Safely fetch ratings directly
    const { data: ratingsData } = await supabase
        .from('shop_ratings')
        .select('shop_id, rating')

    // Sort shops: Premium first, then ranking, then newest
    const shops = rawShops?.map(shop => {
        const matchingRatings = (ratingsData || []).filter(r => r.shop_id === shop.id) || [];
        return {
            ...shop,
            total_reviews: matchingRatings.length,
            average_rating: matchingRatings.length > 0 
                ? matchingRatings.reduce((sum, r) => sum + r.rating, 0) / matchingRatings.length 
                : 0
        }
    }).sort((a, b) => {
        const aPremium = a.profiles?.is_premium_shop ? 1 : 0;
        const bPremium = b.profiles?.is_premium_shop ? 1 : 0;
        if (aPremium !== bPremium) return bPremium - aPremium;
        
        if (a.average_rating !== b.average_rating) {
            return b.average_rating - a.average_rating;
        }

        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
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
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-6 pb-8 sm:pt-8 sm:pb-9 mb-8">
                <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                    <div className="mb-4">
                        <BackButton label="Home" className="!static !bg-[var(--bg-canvas)] !border-[var(--border-subtle)] !text-[var(--text-primary)] hover:!border-[var(--border-strong)] shadow-none rounded-full" />
                    </div>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                                Student Essentials
                            </p>
                            <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] mb-2 flex items-center gap-3">
                                <Store className="w-8 h-8 sm:w-9 sm:h-9 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                                <span>Stationery &amp; <span className="text-[#B24B2B] dark:text-[#E07A5B]">Essentials</span></span>
                            </h1>
                            <p className="text-[var(--text-secondary)] text-sm sm:text-base max-w-xl">
                                Local bookstores, stationery shops, and student utilities near campus.
                            </p>
                        </div>
                        <Link
                            href="/list-shop"
                            className="inline-flex shrink-0 items-center justify-center px-5 py-2.5 text-sm font-medium tracking-[-0.01em] bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white rounded-full transition-colors"
                        >
                            List a shop
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="mb-8">
                    <Link href="/premium-sponsor?type=shop">
                        <div className="rounded-2xl border border-[#DFC68E]/60 dark:border-[#9A6B16]/40 bg-[#FBF6EA] dark:bg-[#221F18] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-[#DFC68E] dark:hover:border-[#9A6B16] transition-colors cursor-pointer">
                            <div>
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6B16] dark:text-[#DEC07D] mb-1 inline-block">For shop owners</span>
                                <h2 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-1">Feature your shop at the top</h2>
                                <p className="text-[var(--text-secondary)] text-sm max-w-xl tabular-nums">Get a sponsored placement for ₹29 once so nearby students find your store first.</p>
                            </div>
                            <div className="shrink-0">
                                <span className="inline-flex items-center gap-2 bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] font-medium px-5 py-2.5 rounded-full text-sm transition-opacity hover:opacity-90">
                                    Sponsor shop
                                </span>
                            </div>
                        </div>
                    </Link>
                </div>

                {error && (
                    <div className="p-4 bg-[#FDF1EF] dark:bg-[#2B1917] text-[#B93829] dark:text-[#EA7B6E] rounded-xl border border-[#E8B4AE] dark:border-[#B93829]/40 font-medium text-sm mb-6">
                        Failed to load shops: {error.message}
                    </div>
                )}

                {!error && (!shops || shops.length === 0) ? (
                    <div className="text-center py-16 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] px-6">
                        <Store className="w-10 h-10 text-[#B24B2B] dark:text-[#E07A5B] opacity-70 mx-auto mb-3" />
                        <h3 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">No shops listed yet</h3>
                        <p className="text-[var(--text-secondary)] text-sm max-w-sm mx-auto mb-6">Add your stationery or student supply shop to Kanelijo.</p>
                        <Link href="/list-shop" className="inline-flex items-center justify-center bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] font-medium px-6 py-2.5 rounded-full hover:opacity-90 transition-opacity text-sm">
                            List a shop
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
