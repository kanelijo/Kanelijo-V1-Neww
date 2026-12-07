import type { Metadata, Viewport } from "next";
import { Poppins, Lobster } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import MainShell from "@/components/layout/MainShell";
import Footer from "@/components/layout/Footer";
import ProfileCompletionGate from "@/components/auth/ProfileCompletionGate";
import FeedbackWidget from "@/components/layout/FeedbackWidget";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import PwaRegister from "@/components/pwa/PwaRegister";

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

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    minimumScale: 1,
    maximumScale: 1,
    userScalable: false,
    viewportFit: "cover",
    themeColor: "#FAF9F6",
};

export const metadata: Metadata = {
    title: {
        default: "Kanelijo — Real Estate, Stay, Personal Financing & #kanelijocommuniti",
        template: "%s | Kanelijo"
    },
    description: "Starting with zero-brokerage room finding, Kanelijo is now a complete platform for Real Estate & Properties, Stay, Personal Financing, Students, and #kanelijocommuniti across India.",
    keywords: [
        "kanelijo", "kanelijocommuniti", "real estate india", "properties for sale", "plots near me",
        "personal financing", "student financing", "stay rooms india", "rooms for rent", "pg near me",
        "hostel near me", "verified rooms", "zero brokerage rooms", "library near me",
        "study library", "coaching classes", "student communities", "single room", "flat for rent", "1bhk",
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
            { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
            { url: '/icon-512x512.png', sizes: '512x512', type: 'image/png' },
            { url: '/favicon-round.png', sizes: '512x512', type: 'image/png' },
        ],
        shortcut: '/favicon.ico',
        apple: [
            { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
        ],
    },
    openGraph: {
        title: "Kanelijo — Real Estate, Stay, Personal Financing & #kanelijocommuniti",
        description: "More than room finding: Kanelijo connects India across Real Estate & Properties, Verified Stay, Personal Financing, Students, and #kanelijocommuniti.",
        url: 'https://kanelijo.com',
        siteName: 'Kanelijo',
        locale: 'en_IN',
        type: 'website',
        images: [{
            url: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
            width: 512,
            height: 512,
            alt: 'Kanelijo — Properties, Stay, Personal Financing & #kanelijocommuniti',
        }],
    },
    twitter: {
        card: 'summary_large_image',
        title: "Kanelijo — Real Estate, Stay & Personal Financing in India",
        description: "Properties, Verified Stay, Personal Financing, Student Essentials & #kanelijocommuniti across India.",
    },
    appleWebApp: {
        capable: true,
        title: "Kanelijo",
        statusBarStyle: "default",
    },
    formatDetection: {
        telephone: false,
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
                                    alternateName: ['#kanelijocommuniti', 'Kanelijo Real Estate & Stay'],
                                    url: 'https://kanelijo.com',
                                    logo: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
                                    description: 'Beginning with zero-brokerage room finding services, Kanelijo has expanded into Real Estate & Properties, Verified Stay, Personal Financing, Students, and #kanelijocommuniti across India.',
                                    foundingDate: '2026',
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
                                    alternateName: ['#kanelijocommuniti', 'Kanelijo Real Estate & Stay'],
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
                                            name: 'Real Estate & Properties',
                                            url: 'https://kanelijo.com/properties',
                                            description: 'Buy, sell, or rent homes, plots, and commercial properties with zero brokerage.'
                                        },
                                        {
                                            '@type': 'WebPage',
                                            name: 'Stay — Verified Rooms & PGs',
                                            url: 'https://kanelijo.com/rooms',
                                            description: 'Verified rooms, hostels, flats, and PGs with direct owner contact across India.'
                                        },
                                        {
                                            '@type': 'WebPage',
                                            name: 'Libraries & Study Spaces',
                                            url: 'https://kanelijo.com/libraries',
                                            description: 'Quiet, air-conditioned study libraries for students and exam preparation.'
                                        },
                                        {
                                            '@type': 'WebPage',
                                            name: 'Coaching & Education Hub',
                                            url: 'https://kanelijo.com/education',
                                            description: 'Top coaching institutes, schools, and student essentials.'
                                        },
                                        {
                                            '@type': 'WebPage',
                                            name: '#kanelijocommuniti & Referrals',
                                            url: 'https://kanelijo.com/referral',
                                            description: 'Student community rewards and #kanelijocommuniti network across India.'
                                        }
                                    ]
                                }
                            ]
                        }) }}
                    />
                    <NextTopLoader color="#E83A30" showSpinner={false} />
                    <PwaRegister />
                    <PostHogProvider>
                        <ProfileCompletionGate>
                        <Navbar />
                        <MainShell>
                            {children}
                        </MainShell>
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
