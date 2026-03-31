import { createClient } from '@/utils/supabase/server';
import { Metadata } from 'next';
import Link from 'next/link';
import { Store } from 'lucide-react';
import ShopCard from '@/components/shops/ShopCard';

export const metadata: Metadata = {
    title: 'Best Tiffins, Groceries & Shops | Kanelijo Sehore',
    description: 'Discover highly-rated tiffin centers, bookstores, laundry services, and essential student shops near you.',
    openGraph: {
        title: 'Best Student Tiffins & Shops | Kanelijo Sehore',
        description: 'Discover highly-rated tiffin centers, bookstores, laundry services, and essential student shops instantly.',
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

    return (
        <div className="min-h-screen bg-white pb-20">

            {/* Page Header — pdfFiller flat */}
            <div className="border-b border-gray-200 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="mb-3">
                        <BackButton label="Home" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-2 flex items-center gap-3">
                        <Store className="w-10 h-10 text-[#E83A30]" />
                        Student Essentials
                    </h1>
                    <p className="text-gray-500 text-lg">Top-rated Tiffin Centers, Bookstores, and Groceries near you.</p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">

                <div className="mb-8">
                    <Link href="/premium-sponsor?type=shop">
                        <div className="border border-gray-200 bg-gray-50 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 hover:border-gray-300 transition-colors group cursor-pointer">
                            <div>
                                <span className="text-xs font-black uppercase tracking-widest text-yellow-600 mb-2 inline-block">Business Growth</span>
                                <h2 className="text-xl sm:text-2xl font-black text-gray-900 mb-1">Supercharge your Shop Sales ⚡</h2>
                                <p className="text-gray-500 text-sm max-w-xl">Get Sponsored on Kanelijo. Just ₹29 lifetime to rank your shop at the top for hundreds of daily students.</p>
                            </div>
                            <div className="shrink-0">
                                <span className="inline-flex items-center gap-2 bg-yellow-400 text-yellow-900 font-black px-5 py-2.5 rounded-lg text-sm group-hover:bg-yellow-500 transition-colors">
                                    Upgrade to Premium
                                </span>
                            </div>
                        </div>
                    </Link>
                </div>

                {error && (
                    <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 font-medium">
                        Failed to load shops: {error.message}
                    </div>
                )}

                {!error && (!shops || shops.length === 0) ? (
                    <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
                        <Store className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No Shops Listed Yet</h3>
                        <p className="text-gray-500 max-w-sm mx-auto mb-6">Boost your student customer base by listing your local shop here.</p>
                        <Link href="/list-shop" className="bg-gray-900 text-white font-bold px-6 py-3 rounded-xl hover:bg-gray-800 transition-colors">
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
