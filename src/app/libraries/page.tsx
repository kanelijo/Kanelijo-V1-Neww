import { createClient } from '@/utils/supabase/server';
import { Metadata } from 'next';
import LibraryCard from '@/components/libraries/LibraryCard';
import { BookOpen } from 'lucide-react';
import Link from 'next/link';
import BackButton from '@/components/ui/BackButton';

export const metadata: Metadata = {
    title: 'Top Student Libraries in Sehore | Kanelijo',
    description: 'Find premium isolated study zones, focus libraries, and reading rooms equipped with AC, Wi-Fi, and RO water in Sehore.',
    openGraph: {
        title: 'Top Student Libraries in Sehore | Kanelijo',
        description: 'Find premium isolated study zones, focus libraries, and reading rooms fully equipped with AC and fast Wi-Fi.',
        images: ['https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'],
    }
}

export const dynamic = 'force-dynamic';

export default async function LibrariesPage() {
    const supabase = createClient();

    // Fetch libraries with owner premium status
    const { data: rawLibraries, error } = await supabase
        .from('libraries')
        .select('*, profiles!owner_id(is_premium_library)');

    // Safely fetch ratings directly to avoid dependency on Postgres Views breaking foreign keys
    const { data: ratingsData } = await supabase
        .from('library_ratings')
        .select('library_id, rating')
        
    // Sort libraries: Premium first, then by the Ranking Algorithm (Rating Math), then by newest
    const libraries = rawLibraries?.map(lib => {
        const matchingRatings = (ratingsData || []).filter(r => r.library_id === lib.id) || [];
        return {
            ...lib,
            total_reviews: matchingRatings.length,
            average_rating: matchingRatings.length > 0 
                ? matchingRatings.reduce((sum, r) => sum + r.rating, 0) / matchingRatings.length 
                : 0
        }
    }).sort((a, b) => {
        // 1. Sponsorship Status Overrides Everything
        const aPremium = a.profiles?.is_premium_library ? 1 : 0;
        const bPremium = b.profiles?.is_premium_library ? 1 : 0;
        if (aPremium !== bPremium) return bPremium - aPremium;
        
        // 2. High Ratings Priority
        if (a.average_rating !== b.average_rating) {
            return b.average_rating - a.average_rating;
        }

        // 3. Recency fallback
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
                            <BookOpen className="w-8 h-8 text-[#F0994E]" />
                            Top Libraries
                        </h1>
                        <p className="text-gray-500 font-medium">Find the perfect silent space to conquer your syllabus natively in Sehore.</p>
                    </div>
                </div>

                <div className="mb-8">
                    <Link href="/premium-sponsor?type=library">
                        <div className="bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-500 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl shadow-orange-500/20 hover:scale-[1.01] transition-transform group cursor-pointer border border-yellow-400">
                            <div>
                                <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-3 inline-block">For Business Owners</span>
                                <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight mb-2">Claim the #1 Spot on Kanelijo.</h2>
                                <p className="text-white/90 font-medium max-w-xl">Upgrade your Library to a Sponsored Listing today. Secure the absolute highest ranking on this page with a glowing Gold Badge for a one-time fee of ₹99.</p>
                            </div>
                            <div className="shrink-0">
                                <span className="bg-white text-orange-600 font-black px-6 py-4 rounded-2xl shadow-lg group-hover:shadow-xl group-active:scale-95 transition-all text-lg flex items-center gap-2">
                                    Become Sponsored
                                </span>
                            </div>
                        </div>
                    </Link>
                </div>

                {error && (
                    <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 font-medium">
                        Failed to load libraries: {error.message}
                    </div>
                )}

                {!error && (!libraries || libraries.length === 0) ? (
                    <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
                        <BookOpen className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No Libraries Listed Yet</h3>
                        <p className="text-gray-500 max-w-sm mx-auto mb-6">Be the first library owner to list your premium seating facilities on Kanelijo.</p>
                        <Link href="/list-library" className="bg-gray-900 text-white font-bold px-6 py-3 rounded-xl hover:bg-gray-800 transition-colors">
                            List Your Business
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {libraries?.map((lib) => (
                            <LibraryCard
                                key={lib.id}
                                id={lib.id}
                                title={lib.title}
                                location={lib.landmark ? `${lib.landmark}, ${lib.address}` : lib.address}
                                monthly_fee={lib.monthly_fee}
                                seating_capacity={lib.seating_capacity}
                                imageUrl={lib.images?.[0] || ''}
                                images={lib.images}
                                amenities={lib.amenities}
                                is_premium={lib.profiles?.is_premium_library}
                                average_rating={lib.average_rating}
                                total_reviews={lib.total_reviews}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
