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

    // Fetch shops
    const { data: shops, error } = await supabase
        .from('shops')
        .select('*')
        .order('created_at', { ascending: false });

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
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
