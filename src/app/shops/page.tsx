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
        <div className="min-h-screen bg-gray-50 pt-20 pb-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                <div className="mb-6 mt-2">
                    <BackButton label="Home" />
                </div>

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-black text-gray-900 flex items-center gap-3 mb-2">
                            <Store className="w-8 h-8 text-[#E83A30]" />
                            Student Essentials
                        </h1>
                        <p className="text-gray-500 font-medium">Discover top-rated Tiffin Centers, Bookstores, and Groceries near you.</p>
                    </div>
                </div>

                <div className="mb-8">
                    <Link href="/premium-sponsor?type=shop">
                        <div className="bg-gradient-to-r from-gray-900 via-black to-gray-900 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl hover:scale-[1.01] transition-transform group cursor-pointer border border-gray-800">
                            <div>
                                <span className="bg-white/10 text-white px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-3 inline-block font-mono text-yellow-500 border border-yellow-500/30">Business Growth</span>
                                <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight mb-2 flex items-center gap-2">
                                    Supercharge your Shop Sales <span className="text-2xl">⚡</span>
                                </h2>
                                <p className="text-gray-400 font-medium max-w-xl">Get verified and Sponsored on Kanelijo. For just ₹29 lifetime, we will bypass the algorithm and rank your shop instantly at the top of the feed to hundreds of daily students.</p>
                            </div>
                            <div className="shrink-0">
                                <span className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 font-black px-6 py-4 rounded-2xl shadow-lg group-hover:shadow-xl shadow-yellow-500/20 group-hover:shadow-yellow-500/40 group-active:scale-95 transition-all text-lg flex items-center gap-2">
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
