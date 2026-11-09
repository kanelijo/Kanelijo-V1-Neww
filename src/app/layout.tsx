import type { Metadata } from "next";
import { Poppins, Lobster } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProfileCompletionGate from "@/components/auth/ProfileCompletionGate";
import FeedbackWidget from "@/components/layout/FeedbackWidget";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

const poppins = Poppins({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
    variable: "--font-poppins",
    display: "swap",
});

const lobster = Lobster({
    weight: "400",
    subsets: ["latin"],
    variable: "--font-lobster",
    display: "swap",
});

export const viewport = {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
    viewportFit: "cover",
};

export const metadata: Metadata = {
    title: {
        default: "Kanelijo — Rooms, PGs, Libraries & Student Living in India | Zero Brokerage",
        template: "%s | Kanelijo"
    },
    description: "Kanelijo is India's student-first platform to find verified rooms, PGs, hostels, libraries, coaching centres, and shops. Zero brokerage, direct owner contact.",
    keywords: [
        "kanelijo", "Team43", "team 43", "Cataverse", "Nilesh Kuntal", "rooms for rent", "pg near me", "hostel near me", "rooms near me",
        "student rooms india", "pg accommodation", "verified rooms",
        "library near me", "study library", "reading room near me",
        "coaching near me", "coaching classes", "JEE coaching", "NEET coaching",
        "stationery shop", "student supplies",
        "premium pg", "zero brokerage rooms",
        "best rooms", "cheap pg", "boys hostel", "girls hostel",
        "single room", "flat for rent", "1bhk",
    ],
    metadataBase: new URL('https://www.kanelijo.com'),
    alternates: {
        canonical: '/',
    },
    icons: {
        icon: [
            { url: '/favicon.ico', sizes: '48x48' },
            { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
            { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
            { url: '/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
            { url: '/favicon-round.png', sizes: '512x512', type: 'image/png' },
        ],
        shortcut: '/favicon.ico',
        apple: [
            { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
        ],
    },
    openGraph: {
        title: "Kanelijo — Best Rooms, PGs, Libraries & Student Living in India",
        description: "Find verified rooms, PGs, hostels, libraries, coaching, and shops. Zero brokerage, direct owner contact. Built for students across India.",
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
        title: "Kanelijo — Rooms, PGs & Libraries in India",
        description: "Zero brokerage student housing & services. Find rooms, libraries, coaching across India.",
    },
    appleWebApp: {
        capable: true,
        title: "Kanelijo",
        statusBarStyle: "default",
    },
    manifest: "/manifest.json",
    verification: {
        google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    },
    other: {
        'geo.region': 'IN',
        'geo.placename': 'India',
    },
};

import NextTopLoader from 'nextjs-toploader';
import Script from 'next/script';
import WhatsAppButton from '@/components/layout/WhatsAppButton';
import BottomNav from '@/components/layout/BottomNav';
import PostHogProvider from '@/components/providers/PostHogProvider';

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <head>
                <link rel="icon" href="/favicon.ico" sizes="48x48" />
                <link rel="icon" href="/favicon-48x48.png" type="image/png" sizes="48x48" />
                <link rel="icon" href="/favicon-96x96.png" type="image/png" sizes="96x96" />
                <link rel="icon" href="/favicon-192x192.png" type="image/png" sizes="192x192" />
                <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800;900&display=swap" rel="stylesheet" />
                {/* Font Awesome 7 Kit requested by user */}
                <script dangerouslySetInnerHTML={{ __html: "window.FontAwesomeConfig = { autoReplaceSvg: 'nest' };" }} />
                <script src="https://kit.fontawesome.com/e719864575.js" crossOrigin="anonymous"></script>
                {/* Font Awesome CSS fallback for instant SSR glyph rendering */}
                <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" crossOrigin="anonymous" referrerPolicy="no-referrer" />
            </head>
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
                                    alternateName: ['Team43', 'Kanelijo Student Platform'],
                                    url: 'https://kanelijo.com',
                                    logo: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
                                    description: 'India\'s student-first platform for verified rooms, PGs, hostels, libraries, coaching, and shops. Zero brokerage, direct owner contact. Built by Team43 under Cataverse.',
                                    foundingDate: '2024',
                                    founder: {
                                        '@type': 'Person',
                                        name: 'Nilesh Kuntal',
                                        jobTitle: 'Founder & Lead Architect',
                                        url: 'https://kanelijo.com/team43',
                                    },
                                    department: {
                                        '@type': 'Organization',
                                        name: 'Team43',
                                        url: 'https://kanelijo.com/team43',
                                        description: 'Product engineering collective crafting student platforms under Cataverse.'
                                    },
                                    parentOrganization: {
                                        '@type': 'Organization',
                                        name: 'Cataverse'
                                    },
                                    areaServed: [
                                        { '@type': 'Country', name: 'India' },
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
                                    alternateName: ['Team43', 'Kanelijo Student Platform'],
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
                                {
                                    '@type': 'SiteNavigationElement',
                                    '@id': 'https://kanelijo.com/#navigation',
                                    name: 'Primary Sitelinks Navigation',
                                    hasPart: [
                                        {
                                            '@type': 'WebPage',
                                            name: 'Team43 Collective & Builds',
                                            url: 'https://kanelijo.com/team43',
                                            description: 'Software and product engineering collective behind Kanelijo and next-gen builds.'
                                        },
                                        {
                                            '@type': 'WebPage',
                                            name: 'Find Student Rooms & PGs',
                                            url: 'https://kanelijo.com/rooms',
                                            description: 'Verified rooms, hostels, and PGs with zero brokerage across India.'
                                        },
                                        {
                                            '@type': 'WebPage',
                                            name: 'Libraries & Study Spaces',
                                            url: 'https://kanelijo.com/libraries',
                                            description: 'Quiet, air-conditioned study libraries for exam preparation.'
                                        },
                                        {
                                            '@type': 'WebPage',
                                            name: 'Coaching & Education Hub',
                                            url: 'https://kanelijo.com/education',
                                            description: 'Top coaching institutes and classes for competitive exams.'
                                        },
                                        {
                                            '@type': 'WebPage',
                                            name: 'Join Team43',
                                            url: 'https://kanelijo.com/join',
                                            description: 'Join the product collective crafting next-gen apps and tools.'
                                        }
                                    ]
                                }
                            ]
                        }) }}
                    />
                    <NextTopLoader color="#E83A30" showSpinner={false} />
                    <PostHogProvider>
                        <ProfileCompletionGate>
                        <Navbar />
                        <main className="flex-grow pt-14 pb-20 md:pb-0">
                            {children}
                        </main>
                    </ProfileCompletionGate>
                    </PostHogProvider>
                    <BottomNav />
                    <WhatsAppButton />
                    <Analytics />
                    <SpeedInsights />
                    <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
                </body>
        </html>
    );
}
