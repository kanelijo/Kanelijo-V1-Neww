import dynamic from 'next/dynamic';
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

export const metadata: Metadata = {
    title: "Kanelijo — Real Estate, Stay, Personal Financing & #kanelijocommuniti",
    description: "Starting with room finding services, Kanelijo has opened wide into Real Estate & Properties, Verified Stay, Personal Financing, Students, and #kanelijocommuniti across India.",
    alternates: { canonical: 'https://kanelijo.com' },
};

export default async function Home() {

    const localBusinessJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        '@id': 'https://kanelijo.com/#localbusiness',
        name: 'Kanelijo',
        description: 'More than room finding — Kanelijo spans Real Estate & Properties, Verified Stay, Personal Financing, Student Essentials, and #kanelijocommuniti across India.',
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
        name: '#kanelijocommuniti & Kanelijo Referral Program (KRP)',
        description: 'Join #kanelijocommuniti across India to connect students, earn direct UPI rewards, and power zero-brokerage stays & real estate.',
        url: 'https://kanelijo.com/referral',
        isPartOf: {
            '@type': 'WebSite',
            name: 'Kanelijo',
            url: 'https://kanelijo.com'
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#FAF9F6] text-[#1A1A1A] font-sans selection:bg-[#E86043] selection:text-white">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(referralProgramJsonLd) }} />

            <main className="flex-1">
                <HeroSection />

                <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-16 pb-24">
                    <FeaturedSlideshow />
                    <ReferralPromo />
                    <FeaturesHighlight />
                    <ExpansionPlan />
                    <SupportSection />
                </div>
            </main>

            <Footer />
            <FeedbackWidget />
        </div>
    );
}
