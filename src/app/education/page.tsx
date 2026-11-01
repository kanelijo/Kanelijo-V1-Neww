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
        <div className="min-h-screen bg-[#FAF9F6] text-[#1A1A1A] pb-24 selection:bg-[#E86043] selection:text-white">
            {submitted && (
                <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-3 text-center">
                    <p className="text-emerald-700 font-bold text-xs uppercase tracking-wider">🎉 Your listing has been submitted successfully! It will go live after review.</p>
                </div>
            )}

            {/* Editorial Header matching SecureBox design */}
            <div className="border-b border-stone-200/80 bg-[#FAF9F6] pt-12 pb-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="mb-4">
                        <BackButton label="Home" className="!bg-white !border-stone-200 !text-stone-800 hover:!bg-stone-50 shadow-2xs rounded-full" />
                    </div>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <p className="text-xs font-black tracking-widest uppercase text-stone-500 mb-3">
                                LIBRARIES & EDUCATION
                            </p>
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif tracking-tight text-[#111111] leading-tight font-normal mb-3">
                                Education Hub
                            </h1>
                            <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-2xl font-normal">
                                Explore top study libraries, coaching institutes, and verified student essentials.
                            </p>
                        </div>
                        <Link 
                            href="/list-education" 
                            className="inline-flex shrink-0 items-center justify-center px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider text-white bg-[#111111] hover:bg-black transition-all shadow-md active:scale-95"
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
                                className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all border ${
                                    isActive 
                                    ? 'bg-[#111111] text-white border-[#111111] shadow-2xs' 
                                    : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400 hover:text-black hover:bg-stone-50'
                                }`}
                            >
                                <Icon className="w-3.5 h-3.5" />
                                {cat.label}
                            </Link>
                        )
                    })}
                </div>

                {error && (
                    <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-200 text-xs font-bold mb-6">
                        Failed to load services: {error.message}
                    </div>
                )}

                {!error && (!services || services.length === 0) ? (
                    <div className="text-center py-16 bg-white rounded-[32px] border border-stone-200/80 shadow-xs max-w-lg mx-auto">
                        <div className="w-16 h-16 bg-[#FDECE7] text-[#D95338] rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <GraduationCap className="w-8 h-8 stroke-[2.2]" />
                        </div>
                        <h3 className="text-xl font-serif text-[#111111] font-normal mb-2">
                            No {CATEGORIES.find(c => c.id === activeCategory)?.label || 'Services'} Listed Yet
                        </h3>
                        <p className="text-stone-500 text-sm max-w-sm mx-auto mb-6">Be the first to list your institution or store on Kanelijo.</p>
                        <Link
                            href={`/list-education?category=${activeCategory}`}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#111111] text-white font-bold text-xs uppercase tracking-wider hover:bg-black transition-all shadow-md"
                        >
                            Add Listing Free
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {services?.map((service) => (
                            <Link key={service.id} href={`/education/${service.id}`} className="group block h-full">
                                <div className="bg-white rounded-[32px] border border-stone-200/80 overflow-hidden shadow-xs hover:shadow-md hover:border-stone-300 transition-all duration-300 h-full flex flex-col">
                                    <div className="relative w-full aspect-[4/3] bg-stone-100 overflow-hidden">
                                        {service.images && service.images.length > 0 ? (
                                            <Image 
                                                src={service.images[0]} 
                                                alt={service.name}
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <BookOpen className="w-12 h-12 text-stone-300" />
                                            </div>
                                        )}
                                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-stone-800 shadow-2xs border border-stone-200/60 capitalize">
                                            {service.category}
                                        </div>
                                    </div>
                                    
                                    <div className="p-5 flex flex-col flex-grow">
                                        <h3 className="font-bold text-stone-900 text-base leading-tight mb-1 group-hover:text-[#D95338] transition-colors line-clamp-1">
                                            {service.name}
                                        </h3>
                                        <div className="flex items-start gap-1 text-stone-500 mb-4">
                                            <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-stone-400" />
                                            <p className="text-xs font-medium line-clamp-2">{service.address}</p>
                                        </div>
                                        
                                        <div className="mt-auto pt-3 border-t border-stone-100 flex items-center gap-1.5 flex-wrap">
                                            {service.services_tags?.slice(0, 3).map((tag: string, i: number) => (
                                                <span key={i} className="bg-stone-50 border border-stone-200/60 text-stone-600 text-[10px] font-bold px-2.5 py-1 rounded-full">
                                                    {tag}
                                                </span>
                                            ))}
                                            {service.services_tags?.length > 3 && (
                                                <span className="text-[10px] font-bold text-stone-400">+{service.services_tags.length - 3}</span>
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
