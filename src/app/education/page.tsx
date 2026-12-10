import { createClient } from '@/utils/supabase/server';
import { Metadata } from 'next';
import { BookOpen, Book, GraduationCap, PenTool, ShoppingBag, MapPin } from 'lucide-react';
import Link from 'next/link';
import BackButton from '@/components/ui/BackButton';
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

export const dynamic = 'force-dynamic';

const CATEGORIES = [
    { id: 'library', label: 'Libraries', icon: BookOpen },
    { id: 'coaching', label: 'Coachings', icon: Book },
    { id: 'school', label: 'Schools', icon: GraduationCap },
    { id: 'stationary', label: 'Stationary', icon: PenTool },
    { id: 'shop', label: 'Shops', icon: ShoppingBag },
];

export default async function EducationPage({ searchParams }: { searchParams: { category?: string; submitted?: string } }) {
    const supabase = createClient();
    const activeCategory = searchParams.category || 'library';
    const submitted = searchParams.submitted === 'true';

    // Fetch education services
    let query = supabase
        .from('education_services')
        .select('*')
        .eq('status', 'active');
        
    if (activeCategory !== 'all') {
        query = query.eq('category', activeCategory);
    }

    const { data: services, error } = await query.order('created_at', { ascending: false });

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-24">
            {submitted && (
                <div className="bg-[#EEF3ED] dark:bg-[#192018] border-b border-[#B5C8B2]/60 dark:border-[#4B6B46]/40 px-4 py-3 text-center">
                    <p className="text-[#4B6B46] dark:text-[#81A97B] font-semibold text-xs uppercase tracking-wider">Listing submitted. It will go live after review.</p>
                </div>
            )}

            {/* Editorial Header */}
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-6 pb-8 sm:pt-8 sm:pb-9">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="mb-4">
                        <BackButton label="Home" className="!static !bg-[var(--bg-canvas)] !border-[var(--border-subtle)] !text-[var(--text-primary)] hover:!border-[var(--border-strong)] shadow-none rounded-full" />
                    </div>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-semibold tracking-wider uppercase text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                                Libraries &amp; Education
                            </p>
                            <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] leading-tight mb-2">
                                Education <span className="text-[#B24B2B] dark:text-[#E07A5B]">Hub</span>
                            </h1>
                            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                                Study libraries, coaching centers, schools, and student supply stores near you.
                            </p>
                        </div>
                        <Link 
                            href="/list-education" 
                            className="inline-flex shrink-0 items-center justify-center px-5 py-2.5 rounded-full text-sm font-medium tracking-[-0.01em] bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white transition-colors"
                        >
                            List a business
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                {/* Category Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
                    {CATEGORIES.map((cat) => {
                        const isActive = activeCategory === cat.id;
                        const Icon = cat.icon;
                        return (
                            <Link 
                                key={cat.id} 
                                href={`/education?category=${cat.id}`}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium tracking-[-0.01em] whitespace-nowrap transition-colors border ${
                                    isActive 
                                    ? 'bg-[#1A1A1A] text-[#FAF9F6] border-[#1A1A1A] dark:bg-[#F3F2EE] dark:text-[#141413] dark:border-[#F3F2EE]' 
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
                    <div className="p-4 bg-[#FDF1EF] dark:bg-[#2B1917] text-[#B93829] dark:text-[#EA7B6E] rounded-xl border border-[#E8B4AE] dark:border-[#B93829]/40 text-sm font-medium mb-6">
                        Failed to load services: {error.message}
                    </div>
                )}

                {!error && (!services || services.length === 0) ? (
                    <div className="text-center py-16 px-6 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] max-w-lg mx-auto">
                        <div className="w-14 h-14 bg-[#FAF0E9] dark:bg-[#231B16] border border-[#D99B84]/45 dark:border-[#B24B2B]/35 text-[#B24B2B] dark:text-[#E07A5B] rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <GraduationCap className="w-7 h-7 stroke-[1.75]" />
                        </div>
                        <h3 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">
                            No {CATEGORIES.find(c => c.id === activeCategory)?.label || 'Services'} listed yet
                        </h3>
                        <p className="text-[var(--text-secondary)] text-sm max-w-sm mx-auto mb-6">Add your institute, school, or store on Kanelijo.</p>
                        <Link
                            href={`/list-education?category=${activeCategory}`}
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] font-medium text-sm hover:opacity-90 transition-opacity"
                        >
                            Add listing
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {services?.map((service) => (
                            <Link key={service.id} href={`/education/${service.id}`} className="group block h-full">
                                <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] overflow-hidden shadow-[var(--shadow-bento)] hover:border-[var(--border-strong)] transition-colors duration-200 h-full flex flex-col">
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
                                    
                                    <div className="p-4 sm:p-5 flex flex-col flex-grow">
                                        <h3 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] text-base leading-tight mb-1.5 group-hover:text-[#B24B2B] dark:group-hover:text-[#E07A5B] transition-colors line-clamp-1">
                                            {service.name}
                                        </h3>
                                        <div className="flex items-start gap-1.5 text-[var(--text-secondary)] mb-4">
                                            <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#B24B2B] dark:text-[#E07A5B]" />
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
