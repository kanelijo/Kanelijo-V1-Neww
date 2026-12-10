import { createClient } from '@/utils/supabase/server';
import { Metadata } from 'next';
import LibraryCard from '@/components/libraries/LibraryCard';
import { BookOpen } from 'lucide-react';
import Link from 'next/link';
import BackButton from '@/components/ui/BackButton';

export const metadata: Metadata = {
    title: 'Best Study Libraries — AC, Wi-Fi, Silent Zones | Kanelijo',
    description: 'Find premium study libraries and reading rooms near you. AC, Wi-Fi, RO water, silent zones. Compare fees, seating capacity & reviews. List your library free on Kanelijo.',
    keywords: ['study library near me', 'reading room near me', 'library near me', 'AC library', 'best library for students', 'library with wifi', 'silent study zone', 'kanelijo library'],
    alternates: { canonical: 'https://kanelijo.com/libraries' },
    openGraph: {
        title: 'Top Study Libraries | Kanelijo',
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
        name: 'Study Libraries on Kanelijo',
        description: 'Verified study libraries and reading rooms across India',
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
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-24">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(libListJsonLd) }} />

            {/* Editorial Header Band */}
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-6 pb-8 sm:pt-8 sm:pb-9 mb-8">
                <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                    <div className="mb-4">
                        <BackButton label="Home" className="!static !bg-[var(--bg-canvas)] !border-[var(--border-subtle)] !text-[var(--text-primary)] hover:!border-[var(--border-strong)] shadow-none rounded-full" />
                    </div>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                                Reading rooms
                            </p>
                            <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] mb-2 flex items-center gap-3">
                                <BookOpen className="w-8 h-8 sm:w-9 sm:h-9 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                                <span>Study spaces &amp; libraries</span>
                            </h1>
                            <p className="text-[var(--text-secondary)] text-sm sm:text-base max-w-xl">
                                Quiet reading rooms near your campus.
                            </p>
                        </div>
                        <Link 
                            href="/list-library" 
                            className="inline-flex shrink-0 items-center justify-center px-5 py-2.5 text-sm font-medium tracking-[-0.01em] bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white rounded-full transition-colors"
                        >
                            List a library
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="mb-8">
                    <Link href="/premium-sponsor?type=library">
                        <div className="rounded-2xl border border-[#DFC68E]/60 dark:border-[#9A6B16]/40 bg-[#FBF6EA] dark:bg-[#221F18] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-[#DFC68E] dark:hover:border-[#9A6B16] transition-colors cursor-pointer">
                            <div>
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6B16] dark:text-[#DEC07D] mb-1 inline-block">For library owners</span>
                                <h2 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-1">Feature your library at the top</h2>
                                <p className="text-[var(--text-secondary)] text-sm max-w-xl tabular-nums">Upgrade to a sponsored listing with a badge for ₹99 once.</p>
                            </div>
                            <div className="shrink-0">
                                <span className="inline-flex items-center gap-2 bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] font-medium px-5 py-2.5 rounded-full text-sm transition-opacity hover:opacity-90">
                                    Sponsor listing
                                </span>
                            </div>
                        </div>
                    </Link>
                </div>

                {error && (
                    <div className="p-4 bg-[#FDF1EF] dark:bg-[#2B1917] text-[#B93829] dark:text-[#EA7B6E] rounded-xl border border-[#E8B4AE] dark:border-[#B93829]/40 font-medium text-sm mb-6">
                        Failed to load libraries: {error.message}
                    </div>
                )}

                {!error && (!libraries || libraries.length === 0) ? (
                    <div className="text-center py-16 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] px-6">
                        <BookOpen className="w-10 h-10 text-[#B24B2B] dark:text-[#E07A5B] opacity-70 mx-auto mb-3" />
                        <h3 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">No libraries listed yet</h3>
                        <p className="text-[var(--text-secondary)] text-sm max-w-sm mx-auto mb-6">List your reading room or library for students nearby.</p>
                        <Link href="/list-library" className="inline-flex items-center justify-center bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] font-medium px-6 py-2.5 rounded-full hover:opacity-90 transition-opacity text-sm">
                            List a library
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
