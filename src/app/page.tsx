import dynamic from 'next/dynamic';
import { unstable_cache } from 'next/cache';
import { createClient as createPublicClient } from '@supabase/supabase-js';
import HeroSection from "@/components/home/HeroSection";

const FeaturedSlideshow = dynamic(() => import('@/components/home/FeaturedSlideshow'));
const FeaturesHighlight = dynamic(() => import('@/components/home/FeaturesHighlight'));
const ExpansionPlan = dynamic(() => import('@/components/home/ExpansionPlan'));
const SupportSection = dynamic(() => import('@/components/home/SupportSection'));
import ReferralPromo from '@/components/home/ReferralPromo';
import Footer from "@/components/layout/Footer";

export const revalidate = 300;
import FeedbackWidget from "@/components/layout/FeedbackWidget";
import { Metadata } from "next";

const getHomeCounts = unstable_cache(
    async () => {
        const supabase = createPublicClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            { auth: { persistSession: false } }
        );
        const [roomsRes, propsRes] = await Promise.all([
            supabase.from('rooms').select('id', { count: 'exact', head: true }).eq('status', 'Available'),
            supabase.from('properties').select('id', { count: 'exact', head: true }).eq('status', 'active'),
        ]);
        return {
            roomsCount: roomsRes.count ?? 0,
            propertiesCount: propsRes.count ?? 0,
        };
    },
    ['home-stats-counts'],
    { revalidate: 120 }
);

export const metadata: Metadata = {
    title: "Kanelijo — Real Estate, Stay, Personal Financing & Student Services",
    description: "Starting with room finding services, Kanelijo has opened wide into Real Estate & Properties, Verified Stay, Personal Financing, and Student Communities across India.",
    alternates: { canonical: 'https://kanelijo.com' },
};

export default async function Home() {
    const { roomsCount, propertiesCount } = await getHomeCounts().catch(() => ({
        roomsCount: 0,
        propertiesCount: 0,
    }));
    const totalSpaces = roomsCount + propertiesCount;

    const localBusinessJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        '@id': 'https://kanelijo.com/#localbusiness',
        name: 'Kanelijo',
        description: 'More than room finding — Kanelijo spans Real Estate & Properties, Verified Stay, Personal Financing, and Student Essentials across India.',
        url: 'https://kanelijo.com',
        logo: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
        image: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
        priceRange: '₹500 - ₹50000000',
        address: {
            '@type': 'PostalAddress',
            addressLocality: 'Sehore',
            addressRegion: 'Madhya Pradesh',
            addressCountry: 'IN',
            postalCode: '466001',
        },
        geo: {
            '@type': 'GeoCoordinates',
            latitude: 23.2005,
            longitude: 77.0835,
        },
        areaServed: ['India'],
        serviceType: ['Real Estate', 'Properties', 'Plots', 'Personal Financing', 'Stay', 'Rooms', 'PG Rooms', 'Flats', 'Student Communities', 'Libraries'],
        openingHoursSpecification: {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            opens: '00:00',
            closes: '23:59',
        },
    };

    const referralProgramJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': 'https://kanelijo.com/referral#webpage',
        name: '#kanelijocommunity & Kanelijo Referral Program (KRP)',
        description: 'Join #kanelijocommunity across India to connect students, earn direct UPI rewards, and power zero-brokerage stays & real estate.',
        url: 'https://kanelijo.com/referral',
        isPartOf: {
            '@type': 'WebSite',
            name: 'Kanelijo',
            url: 'https://kanelijo.com'
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] font-sans selection:bg-[#FF6B4A] selection:text-white">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(referralProgramJsonLd) }} />

            <main className="flex-1">
                <HeroSection totalSpaces={totalSpaces} />

                <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 space-y-16 py-16 sm:py-24">
                    <FeaturedSlideshow />
                    <FeaturesHighlight />
                    <ReferralPromo />
                    <ExpansionPlan />
                    <SupportSection />
                </div>
            </main>

            <Footer />
            <FeedbackWidget />
        </div>
    );
}
