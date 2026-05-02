import { createClient } from '@/utils/supabase/server';
import { Metadata } from 'next';
import LibraryCard from '@/components/libraries/LibraryCard';
import { BookOpen } from 'lucide-react';
import Link from 'next/link';
import BackButton from '@/components/ui/BackButton';

export const metadata: Metadata = {
    title: 'Best Study Libraries in Sehore & Bhopal — AC, Wi-Fi, Silent Zones | Kanelijo',
    description: 'Find premium study libraries and reading rooms in Sehore and Bhopal. AC, Wi-Fi, RO water, silent zones. Compare fees, seating capacity & reviews. List your library free on Kanelijo.',
    keywords: ['library in sehore', 'study library sehore', 'reading room near me', 'library near me bhopal', 'AC library sehore', 'best library for students', 'library with wifi sehore', 'silent study zone', 'kanelijo library'],
    alternates: { canonical: 'https://kanelijo.com/libraries' },
    openGraph: {
        title: 'Top Study Libraries in Sehore & Bhopal | Kanelijo',
        description: 'Find premium isolated study zones, focus libraries, and reading rooms with AC, Wi-Fi and RO water.',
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
    // ItemList JSON-LD for Google to index all library deep links
    const libListJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Study Libraries in Sehore & Bhopal',
        description: 'Verified study libraries and reading rooms in Sehore and Bhopal, Madhya Pradesh',
        numberOfItems: libraries?.length || 0,
        itemListElement: (libraries || []).slice(0, 20).map((lib, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `https://kanelijo.com/libraries/${lib.id}`,
            name: lib.title,
            image: lib.images?.[0],
        })),
    };

    return (
        <div className="min-h-screen bg-white pb-20">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(libListJsonLd) }} />

            {/* Hero Banner — animated gradient */}
            <div className="w-full border-b border-gray-200 mb-8">
                <div className="relative w-full pt-5 pb-8 md:pb-10 bg-gradient-to-br from-[#E83A30] via-[#d04535] to-[#F0994E] overflow-hidden" style={{backgroundSize: '200% 200%', animation: 'gradientShift 8s ease infinite'}}>
                    {/* Animated floating orbs */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 animate-pulse" />
                    <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-white/5 rounded-full translate-y-1/2 animate-pulse" style={{animationDelay: '2s'}} />
                    <div className="absolute top-1/2 right-1/4 w-20 h-20 bg-white/10 rounded-full animate-pulse" style={{animationDelay: '4s'}} />
                    <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-orange-400/20 rounded-full blur-3xl" />
                    <div className="absolute -top-10 -right-10 w-56 h-56 bg-red-600/20 rounded-full blur-3xl" />
                    
                    {/* Content */}
                    <div className="relative z-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                        <div className="mb-4">
                            <BackButton label="Home" className="!bg-white/10 !backdrop-blur-md !border-white/20 !text-white hover:!bg-white/20 hover:!text-white shadow-none" />
                        </div>
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                            <div>
                                <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2 flex items-center gap-3 drop-shadow-sm">
                                    <BookOpen className="w-10 h-10 text-white/90" />
                                    Top Libraries
                                </h1>
                                <p className="text-white/90 text-lg font-medium drop-shadow-sm">
                                    Find the perfect silent space to conquer your syllabus in Sehore.
                                </p>
                            </div>
                            <Link 
                                href="/list-library" 
                                className="inline-flex shrink-0 items-center justify-center px-6 py-2.5 text-sm font-bold text-gray-900 bg-white hover:bg-gray-50 rounded-lg transition-colors shadow-sm"
                            >
                                List Library Free
                            </Link>
                        </div>
                    </div>
                </div>
                <style>{`
                    @keyframes gradientShift {
                        0% { background-position: 0% 50%; }
                        50% { background-position: 100% 50%; }
                        100% { background-position: 0% 50%; }
                    }
                `}</style>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">

                <div className="mb-8">
                    <Link href="/premium-sponsor?type=library">
                        <div className="border border-yellow-300 bg-yellow-50 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 hover:border-yellow-400 transition-colors group cursor-pointer">
                            <div>
                                <span className="text-xs font-black uppercase tracking-widest text-yellow-700 mb-2 inline-block">For Business Owners</span>
                                <h2 className="text-xl sm:text-2xl font-black text-gray-900 mb-1">Claim the #1 Spot on Kanelijo.</h2>
                                <p className="text-gray-500 text-sm max-w-xl">Upgrade to a Sponsored Listing. Secure the top rank with a Gold Badge for just ₹99 once.</p>
                            </div>
                            <div className="shrink-0">
                                <span className="inline-flex items-center gap-2 bg-yellow-400 text-yellow-900 font-black px-5 py-2.5 rounded-lg text-sm group-hover:bg-yellow-500 transition-colors">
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
