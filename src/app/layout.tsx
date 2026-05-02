import type { Metadata } from "next";
import { Poppins, Lobster } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProfileCompletionGate from "@/components/auth/ProfileCompletionGate";
import AppPromoBanner from "@/components/layout/AppPromoBanner";
import FeedbackWidget from "@/components/layout/FeedbackWidget";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

const poppins = Poppins({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
    variable: "--font-poppins",
    display: "optional",
});

const lobster = Lobster({
    weight: "400",
    subsets: ["latin"],
    variable: "--font-lobster",
    display: "optional",
});

export const metadata: Metadata = {
    title: {
        default: "Kanelijo — Rooms, PGs, Libraries & Student Living in Sehore, Bhopal | Zero Brokerage",
        template: "%s | Kanelijo"
    },
    description: "Kanelijo is India's student-first platform to find verified rooms, PGs, hostels, libraries, coaching centres, and shops in Sehore, Bhopal & Madhya Pradesh. Zero brokerage, direct owner contact. Also home to ZenZa — the social network built for students.",
    keywords: [
        "kanelijo", "rooms in sehore", "pg in sehore", "hostel sehore", "rooms for rent sehore",
        "rooms near me bhopal", "pg near me bhopal", "student rooms madhya pradesh",
        "library in sehore", "study library sehore", "reading room near me",
        "coaching in sehore", "coaching classes bhopal", "JEE coaching sehore", "NEET coaching sehore",
        "school in sehore", "CBSE school sehore", "MP board school sehore",
        "stationery shop sehore", "student supplies bhopal",
        "rooms for students", "zero brokerage rooms", "verified rooms", "premium pg",
        "zenza social network", "student social media",
        "best rooms in sehore", "cheap pg sehore", "boys hostel sehore", "girls hostel sehore",
        "single room sehore", "flat for rent sehore", "1bhk sehore",
    ],
    metadataBase: new URL('https://kanelijo.com'),
    alternates: {
        canonical: '/',
    },
    openGraph: {
        title: "Kanelijo — Best Rooms, PGs, Libraries & Student Living in Sehore & Bhopal",
        description: "Find verified rooms, PGs, hostels, libraries, coaching, and shops. Zero brokerage, direct owner contact. Built for students in Madhya Pradesh.",
        url: 'https://kanelijo.com',
        siteName: 'Kanelijo',
        locale: 'en_IN',
        type: 'website',
        images: [{
            url: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
            width: 512,
            height: 512,
            alt: 'Kanelijo — Student Living Platform',
        }],
    },
    twitter: {
        card: 'summary_large_image',
        title: "Kanelijo — Rooms, PGs & Libraries in Sehore",
        description: "Zero brokerage student housing & services. Find rooms, libraries, coaching in Sehore & Bhopal.",
    },
    icons: {
        icon: "/favicon-round.png"
    },
    manifest: "/manifest.json",
    other: {
        'geo.region': 'IN-MP',
        'geo.placename': 'Sehore, Madhya Pradesh',
        'geo.position': '23.2005;77.0835',
        'ICBM': '23.2005, 77.0835',
    },
};

import NextTopLoader from 'nextjs-toploader';
import Script from 'next/script';
import WhatsAppButton from '@/components/layout/WhatsAppButton';

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
                <body className={`${poppins.variable} ${lobster.variable} antialiased flex flex-col min-h-screen relative`}>
                    {/* Global SEO: Organization + WebSite structured data */}
                    <script
                        type="application/ld+json"
                        dangerouslySetInnerHTML={{ __html: JSON.stringify({
                            '@context': 'https://schema.org',
                            '@graph': [
                                {
                                    '@type': 'Organization',
                                    '@id': 'https://kanelijo.com/#organization',
                                    name: 'Kanelijo',
                                    url: 'https://kanelijo.com',
                                    logo: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
                                    description: 'India\'s student-first platform for verified rooms, PGs, hostels, libraries, coaching, and shops in Sehore, Bhopal & Madhya Pradesh. Also home to ZenZa — the social network for students.',
                                    foundingDate: '2024',
                                    areaServed: [
                                        { '@type': 'City', name: 'Sehore', containedInPlace: { '@type': 'State', name: 'Madhya Pradesh' } },
                                        { '@type': 'City', name: 'Bhopal', containedInPlace: { '@type': 'State', name: 'Madhya Pradesh' } },
                                    ],
                                    sameAs: [
                                        'https://www.instagram.com/kanelijo/',
                                    ],
                                },
                                {
                                    '@type': 'WebSite',
                                    '@id': 'https://kanelijo.com/#website',
                                    url: 'https://kanelijo.com',
                                    name: 'Kanelijo',
                                    publisher: { '@id': 'https://kanelijo.com/#organization' },
                                    potentialAction: {
                                        '@type': 'SearchAction',
                                        target: {
                                            '@type': 'EntryPoint',
                                            urlTemplate: 'https://kanelijo.com/rooms?q={search_term_string}',
                                        },
                                        'query-input': 'required name=search_term_string',
                                    },
                                },
                            ]
                        }) }}
                    />
                    <NextTopLoader color="#E83A30" showSpinner={false} />
                    <ProfileCompletionGate>
                        <Navbar />
                        <main className="flex-grow pt-16">
                            {children}
                        </main>
                    </ProfileCompletionGate>
                    <WhatsAppButton />
                    <AppPromoBanner />
                    <Analytics />
                    <SpeedInsights />
                    <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
                </body>
        </html>
    );
}
