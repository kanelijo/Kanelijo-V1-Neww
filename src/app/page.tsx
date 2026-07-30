import dynamic from 'next/dynamic';
import HeroSection from "@/components/home/HeroSection";

const FeaturedSlideshow = dynamic(() => import('@/components/home/FeaturedSlideshow'));
const FoundersHubFeature = dynamic(() => import('@/components/home/FoundersHubFeature'));
const FeaturesHighlight = dynamic(() => import('@/components/home/FeaturesHighlight'));
const ExpansionPlan = dynamic(() => import('@/components/home/ExpansionPlan'));
const SupportSection = dynamic(() => import('@/components/home/SupportSection'));
import ReferralPromo from '@/components/home/ReferralPromo';
import { createClient } from "@/utils/supabase/server";
import Footer from "@/components/layout/Footer";
import FeedbackWidget from "@/components/layout/FeedbackWidget";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Kanelijo — Best Rooms, PGs, Libraries & Student Living in India | Zero Brokerage",
    description: "Find the best verified rooms, PGs, hostels, libraries, coaching centres & shops across India. Zero brokerage, direct owner contact.",
    alternates: { canonical: 'https://kanelijo.com' },
};

export default async function Home() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const localBusinessJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        '@id': 'https://kanelijo.com/#localbusiness',
        name: 'Kanelijo',
        description: 'Student-first platform for verified rooms, PGs, hostels, libraries, coaching, and shops across India. Zero brokerage, direct owner contact.',
        url: 'https://kanelijo.com',
        logo: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
        image: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
        priceRange: '₹500 - ₹15000',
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
        serviceType: ['Student Rooms', 'PG Accommodation', 'Hostels', 'Libraries', 'Coaching Classes', 'Stationery Shops'],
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
        name: 'Kanelijo Referral Program (KRP) - Earn Payouts',
        description: 'Earn real cash rewards and direct wallet payouts by listing verified student accommodations in Sehore, Indore, and across India on Kanelijo.',
        url: 'https://kanelijo.com/referral',
        isPartOf: {
            '@type': 'WebSite',
            name: 'Kanelijo',
            url: 'https://kanelijo.com'
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#FAFAFA] relative z-0">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(referralProgramJsonLd) }} />
            <div className="absolute top-0 inset-x-0 h-[800px] overflow-hidden -z-10 pointer-events-none">
                <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-[100%] bg-gradient-to-br from-orange-200/40 to-[#E83A30]/10 blur-[120px] animate-pulse-slow will-change-transform"></div>
                <div className="absolute top-[10%] -right-[10%] w-[60%] h-[80%] rounded-[100%] bg-gradient-to-bl from-orange-100/60 to-red-200/40 blur-[150px] will-change-transform"></div>
                <div className="absolute top-[40%] left-[20%] w-[40%] h-[40%] rounded-[100%] bg-gradient-to-r from-white/80 to-transparent blur-[80px] will-change-transform"></div>
            </div>

            <HeroSection isLoggedIn={!!user} />

            {/* Each section is wrapped in a padded container with 3D card elevation */}
            <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
                <div className="section-card overflow-hidden">
                    <FeaturedSlideshow />
                </div>
                <FoundersHubFeature />
                <ReferralPromo />
                <div className="section-card overflow-hidden">
                    <FeaturesHighlight />
                </div>
                <div className="section-card overflow-hidden">
                    <ExpansionPlan />
                </div>
                <div className="section-card overflow-hidden">
                    <SupportSection />
                </div>
            </div>
            <Footer />
            <FeedbackWidget />
        </div>
    );
}
