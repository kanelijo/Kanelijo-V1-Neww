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
        <div className="min-h-screen bg-white pb-20">
            {submitted && (
                <div className="bg-green-50 border-b border-green-200 px-4 py-3 text-center">
                    <p className="text-green-700 font-bold text-sm">🎉 Your listing has been submitted successfully! It will go live after admin review.</p>
                </div>
            )}
            <div className="w-full border-b border-gray-200 mb-8">
                <div className="relative w-full pt-5 pb-8 md:pb-10 bg-gradient-to-br from-[#E83A30] via-[#d04535] to-[#F0994E] overflow-hidden" style={{backgroundSize: '200% 200%', animation: 'gradientShift 8s ease infinite'}}>
                    {/* Animated floating orbs */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 animate-pulse" />
                    <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-white/5 rounded-full translate-y-1/2 animate-pulse" style={{animationDelay: '2s'}} />
                    <div className="absolute top-1/2 right-1/4 w-20 h-20 bg-white/10 rounded-full animate-pulse" style={{animationDelay: '4s'}} />
                    
                    {/* Content */}
                    <div className="relative z-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                        <div className="mb-4">
                            <BackButton label="Home" className="!bg-white/10 !backdrop-blur-md !border-white/20 !text-white hover:!bg-white/20 hover:!text-white shadow-none" />
                        </div>
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                            <div>
                                <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2 flex items-center gap-3 drop-shadow-sm">
                                    <GraduationCap className="w-10 h-10 text-white/90" />
                                    Education Hub
                                </h1>
                                <p className="text-white/90 text-lg font-medium drop-shadow-sm">
                                    Explore the best libraries, coachings, and student essentials.
                                </p>
                            </div>
                            <Link 
                                href="/list-education" 
                                className="inline-flex shrink-0 items-center justify-center px-6 py-2.5 text-sm font-bold text-[#E83A30] bg-white hover:bg-gray-50 rounded-lg transition-colors shadow-sm"
                            >
                                List Your Business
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

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Category Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
                    {CATEGORIES.map((cat) => {
                        const isActive = activeCategory === cat.id;
                        const Icon = cat.icon;
                        return (
                            <Link 
                                key={cat.id} 
                                href={`/education?category=${cat.id}`}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all border ${
                                    isActive 
                                    ? 'bg-[#E83A30] text-white border-[#E83A30] shadow-md shadow-red-500/20' 
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                }`}
                            >
                                <Icon className="w-4 h-4" />
                                {cat.label}
                            </Link>
                        )
                    })}
                </div>

                {error && (
                    <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 font-medium">
                        Failed to load services: {error.message}
                    </div>
                )}

                {!error && (!services || services.length === 0) ? (
                    <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm mt-8">
                        <GraduationCap className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No {CATEGORIES.find(c => c.id === activeCategory)?.label || 'Services'} Listed Yet</h3>
                        <p className="text-gray-500 max-w-sm mx-auto mb-6">Be the first to list your business in this category on Kanelijo.</p>
                        <Link href={`/list-education?category=${activeCategory}`} className="bg-gray-900 text-white font-bold px-6 py-3 rounded-xl hover:bg-gray-800 transition-colors">
                            Add Listing
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {services?.map((service) => (
                            <Link key={service.id} href={`/education/${service.id}`} className="group block h-full">
                                <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-gray-300 transition-all duration-300 h-full flex flex-col">
                                    <div className="relative w-full aspect-[4/3] bg-gray-100 overflow-hidden">
                                        {service.images && service.images.length > 0 ? (
                                            <Image 
                                                src={service.images[0]} 
                                                alt={service.name}
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <BookOpen className="w-12 h-12 text-gray-300" />
                                            </div>
                                        )}
                                        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-md text-xs font-black text-gray-900 shadow-sm capitalize border border-white/50">
                                            {service.category}
                                        </div>
                                    </div>
                                    
                                    <div className="p-4 flex flex-col flex-grow">
                                        <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1 group-hover:text-[#E83A30] transition-colors line-clamp-1">{service.name}</h3>
                                        <div className="flex items-start gap-1 text-gray-500 mb-3">
                                            <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                                            <p className="text-xs font-medium line-clamp-2">{service.address}</p>
                                        </div>
                                        
                                        <div className="mt-auto pt-3 border-t border-gray-100 flex items-center gap-2 flex-wrap">
                                            {service.services_tags?.slice(0, 3).map((tag: string, i: number) => (
                                                <span key={i} className="bg-gray-50 border border-gray-100 text-gray-600 text-[10px] font-bold px-2 py-1 rounded-md">
                                                    {tag}
                                                </span>
                                            ))}
                                            {service.services_tags?.length > 3 && (
                                                <span className="text-[10px] font-bold text-gray-400">+{service.services_tags.length - 3}</span>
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
