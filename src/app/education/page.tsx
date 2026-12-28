import { unstable_cache } from 'next/cache';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { Metadata } from 'next';
import { BookOpen, Book, GraduationCap, PenTool, ShoppingBag, MapPin } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const CATEGORY_SEO: Record<string, { title: string; desc: string; keywords: string[] }> = {
    library: {
        title: 'Best Libraries in Sehore & Bhopal — Study Rooms, Silent Zones',
        desc: 'Find premium study libraries, reading rooms, and silent zones in Sehore and Bhopal. Compare fees, amenities & reviews.',
        keywords: ['library in sehore', 'study library bhopal', 'reading room near me', 'AC library sehore'],
    },
    coaching: {
        title: 'Top Coaching Classes in Sehore & Bhopal — JEE, NEET, Board',
        desc: 'Discover the best coaching institutes for JEE, NEET, MPSI, and board exams in Sehore and Bhopal. Compare fees & faculty.',
        keywords: ['coaching in sehore', 'JEE coaching bhopal', 'NEET coaching sehore', 'MPSI coaching', 'tuition classes sehore'],
    },
    school: {
        title: 'Best Schools in Sehore & Bhopal — CBSE, MP Board, ICSE',
        desc: 'Find top-rated CBSE, MP Board, and private schools in Sehore and Bhopal. Compare facilities, fees & reviews.',
        keywords: ['school in sehore', 'CBSE school sehore', 'MP board school bhopal', 'best school near me'],
    },
    stationary: {
        title: 'Stationery Shops in Sehore — Student Supplies & Essentials',
        desc: 'Find trusted stationery shops for notebooks, art supplies, exam materials in Sehore. Student-verified on Kanelijo.',
        keywords: ['stationery shop sehore', 'student supplies bhopal', 'notebook shop near me'],
    },
    shop: {
        title: 'Student Shops & Essential Stores in Sehore & Bhopal',
        desc: 'Discover essential student shops — from print shops to electronic repairs in Sehore and Bhopal.',
        keywords: ['student shop sehore', 'shop near me bhopal', 'student essentials'],
    },
};

export async function generateMetadata({ searchParams }: { searchParams: { category?: string } }): Promise<Metadata> {
    const cat = searchParams.category || 'library';
    const seo = CATEGORY_SEO[cat] || CATEGORY_SEO.library;
    return {
        title: `${seo.title} | Kanelijo Education Hub`,
        description: seo.desc,
        keywords: [...seo.keywords, 'kanelijo education', 'education hub sehore'],
        alternates: { canonical: `https://kanelijo.com/education${cat !== 'library' ? `?category=${cat}` : ''}` },
        openGraph: {
            title: seo.title,
            description: seo.desc,
            images: ['https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'],
        },
    }
}

function getPublicSupabase() {
    return createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { auth: { persistSession: false } }
    );
}

const getCachedEducationServices = unstable_cache(
    async (category: string) => {
        const supabase = getPublicSupabase();
        let query = supabase
            .from('education_services')
            .select('*')
            .eq('status', 'active');

        if (category !== 'all') {
            query = query.eq('category', category);
        }

        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return data || [];
    },
    ['education-services'],
    { revalidate: 300, tags: ['education'] }
);

const CATEGORIES = [
    { id: 'library', label: 'Libraries', icon: BookOpen },
    { id: 'coaching', label: 'Coachings', icon: Book },
    { id: 'school', label: 'Schools', icon: GraduationCap },
    { id: 'stationary', label: 'Stationary', icon: PenTool },
    { id: 'shop', label: 'Shops', icon: ShoppingBag },
];

export default async function EducationPage({ searchParams }: { searchParams: { category?: string; submitted?: string } }) {
    const activeCategory = searchParams.category || 'library';
    const submitted = searchParams.submitted === 'true';

    let services: any[] = [];
    let error: { message: string } | null = null;
    try {
        services = await getCachedEducationServices(activeCategory);
    } catch (err: any) {
        error = { message: err?.message || 'Unable to load services.' };
    }

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-24">
            {submitted && (
                <div className="bg-[#30D158]/10 border-b border-[#30D158]/30 px-4 py-3 text-center">
                    <p className="text-[#30D158] font-semibold text-xs uppercase tracking-wider">🎉 Your listing has been submitted successfully! It will go live after review.</p>
                </div>
            )}

            {/* Editorial Header */}
            <div className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-4 pb-5 sm:pt-5 sm:pb-6">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 left-1/2 h-[260px] w-[620px] -translate-x-1/2 rounded-full opacity-25 blur-[95px] dark:opacity-20"
                    style={{
                        background:
                            'radial-gradient(circle, rgba(255,159,10,0.45) 0%, rgba(255,107,74,0.28) 55%, transparent 100%)',
                    }}
                />
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] leading-tight mb-2">
                                Education <span className="mango-text-gradient">Hub</span>
                            </h1>
                            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                                Explore top study libraries, coaching institutes, and verified student essentials.
                            </p>
                        </div>
                        <Link 
                            href="/list-education" 
                            className="inline-flex shrink-0 items-center justify-center px-6 py-3 rounded-full text-sm font-medium tracking-[-0.01em] text-white bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 transition-all shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] active:scale-95"
                        >
                            List Your Business
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                {/* Category Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-hide">
                    {CATEGORIES.map((cat) => {
                        const isActive = activeCategory === cat.id;
                        const Icon = cat.icon;
                        return (
                            <Link 
                                key={cat.id} 
                                href={`/education?category=${cat.id}`}
                                className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-medium tracking-[-0.01em] whitespace-nowrap transition-all border ${
                                    isActive 
                                    ? 'bg-[#1D1D1F] text-[#F5F5F7] border-[#1D1D1F] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] dark:border-[#F5F5F7] shadow-sm' 
                                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                                }`}
                            >
                                <Icon className="w-3.5 h-3.5" />
                                {cat.label}
                            </Link>
                        )
                    })}
                </div>

                {error && (
                    <div className="p-4 bg-[#FF375F]/10 text-[#FF375F] rounded-xl border border-[#FF375F]/30 text-sm font-medium mb-6">
                        Failed to load services: {error.message}
                    </div>
                )}

                {!error && (!services || services.length === 0) ? (
                    <div className="text-center py-16 px-6 bg-[var(--bg-surface)] rounded-[24px] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] max-w-lg mx-auto">
                        <div className="w-16 h-16 bg-[#FF9F0A]/15 border border-[#FF9F0A]/25 text-[#FF9F0A] rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <GraduationCap className="w-8 h-8 stroke-[2]" />
                        </div>
                        <h3 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">
                            No {CATEGORIES.find(c => c.id === activeCategory)?.label || 'Services'} Listed Yet
                        </h3>
                        <p className="text-[var(--text-secondary)] text-sm max-w-sm mx-auto mb-6">Be the first to list your institution or store on Kanelijo.</p>
                        <Link
                            href={`/list-education?category=${activeCategory}`}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] font-medium text-sm hover:opacity-90 transition-all shadow-sm"
                        >
                            Add Listing Free
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {services?.map((service) => (
                            <Link key={service.id} href={`/education/${service.id}`} className="group block h-full">
                                <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] overflow-hidden shadow-[var(--shadow-bento)] hover:border-[rgba(255,159,10,0.34)] transition-all duration-300 h-full flex flex-col">
                                    <div className="relative w-full aspect-[4/3] bg-[var(--bg-canvas)] overflow-hidden">
                                        {service.images && service.images.length > 0 ? (
                                            <Image 
                                                src={service.images[0]} 
                                                alt={service.name}
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <BookOpen className="w-12 h-12 text-[var(--text-secondary)] opacity-35" />
                                            </div>
                                        )}
                                        <div className="absolute top-3 left-3 bg-[var(--bg-surface-elevated)] backdrop-blur-xl px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)] shadow-sm border border-[var(--border-glass)] capitalize">
                                            {service.category}
                                        </div>
                                    </div>
                                    
                                    <div className="p-5 flex flex-col flex-grow">
                                        <h3 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] text-base leading-tight mb-1.5 group-hover:text-[#FF6B4A] transition-colors line-clamp-1">
                                            {service.name}
                                        </h3>
                                        <div className="flex items-start gap-1.5 text-[var(--text-secondary)] mb-4">
                                            <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#FF9F0A]" />
                                            <p className="text-xs font-medium line-clamp-2">{service.address}</p>
                                        </div>
                                        
                                        <div className="mt-auto pt-3 border-t border-[var(--border-subtle)] flex items-center gap-1.5 flex-wrap">
                                            {service.services_tags?.slice(0, 3).map((tag: string, i: number) => (
                                                <span key={i} className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-[11px] font-medium px-2.5 py-1 rounded-full">
                                                    {tag}
                                                </span>
                                            ))}
                                            {service.services_tags?.length > 3 && (
                                                <span className="text-[11px] font-semibold text-[var(--text-secondary)] tabular-nums">+{service.services_tags.length - 3}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
