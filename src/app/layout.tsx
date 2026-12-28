import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import MainShell from "@/components/layout/MainShell";
import Footer from "@/components/layout/Footer";
import ProfileCompletionGate from "@/components/auth/ProfileCompletionGate";
import FeedbackWidget from "@/components/layout/FeedbackWidget";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import PwaRegister from "@/components/pwa/PwaRegister";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import WebsiteTracker from "@/components/analytics/WebsiteTracker";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
    display: "swap",
});

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    minimumScale: 1,
    maximumScale: 1,
    userScalable: false,
    viewportFit: "cover",
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#F5F5F7" },
        { media: "(prefers-color-scheme: dark)", color: "#0B0B0F" },
    ],
};

export const metadata: Metadata = {
    title: {
        default: "Kanelijo — Verified Rooms, PGs, Properties & Student Living",
        template: "%s | Kanelijo"
    },
    description: "Zero-brokerage verified rooms, PGs, hostels, flats, properties, study libraries, and student communities across India — connecting you directly with owners.",
    keywords: [
        "kanelijo", "kanelijocommunity", "rooms for rent", "pg near me", "hostel near me",
        "student accommodation", "verified rooms", "zero brokerage rooms", "flat for rent", "1bhk",
        "properties for sale", "plots near me", "library near me", "study library",
        "coaching classes", "student communities", "single room",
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
        title: "Kanelijo — Verified Rooms, PGs, Properties & Student Living",
        description: "Find zero-brokerage rooms, PGs, verified properties, study libraries, and local student communities across India.",
        url: 'https://kanelijo.com',
        siteName: 'Kanelijo',
        locale: 'en_IN',
        type: 'website',
        images: [{
            url: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
            width: 512,
            height: 512,
            alt: 'Kanelijo — Rooms, PGs, Properties & Student Living',
        }],
    },
    twitter: {
        card: 'summary_large_image',
        title: "Kanelijo — Verified Rooms, PGs & Student Living in India",
        description: "Zero-brokerage rooms, PGs, properties, libraries, and student essentials across India.",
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

const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem("kanelijo-theme") || localStorage.getItem("theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var resolved = stored === "light" || stored === "dark" ? stored : (stored === "system" && prefersDark ? "dark" : "light");
    var root = document.documentElement;
    if (resolved === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.dataset.theme = resolved;
  } catch (e) {}
})();
`;

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning className={`${inter.variable} h-full antialiased`}>
            <head>
                <link rel="icon" href="/favicon.ico" sizes="48x48" />
                <link rel="icon" href="/favicon-48x48.png" type="image/png" sizes="48x48" />
                <link rel="icon" href="/favicon-96x96.png" type="image/png" sizes="96x96" />
                <link rel="icon" href="/favicon-192x192.png" type="image/png" sizes="192x192" />
                <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
                <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" crossOrigin="anonymous" referrerPolicy="no-referrer" />
                <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
            </head>
            <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] font-sans flex flex-col relative">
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
                                    alternateName: ['Kanelijo Rooms & Stays', '#kanelijocommunity'],
                                    url: 'https://kanelijo.com',
                                    logo: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
                                    description: 'Zero-brokerage verified rooms, PGs, hostels, properties, study libraries, and student communities across India.',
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
                                    alternateName: ['Kanelijo Rooms & Stays'],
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
                                            name: 'Properties & Flats',
                                            url: 'https://kanelijo.com/properties',
                                            description: 'Browse verified flats, homes, plots, and local properties with direct owner contact.'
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
                                            name: '#kanelijocommunity & Referrals',
                                            url: 'https://kanelijo.com/referral',
                                            description: 'Student community rewards and referral network across India.'
                                        }
                                    ]
                                }
                            ]
                        }) }}
                    />
                    <NextTopLoader color="#FF9F0A" showSpinner={false} />
                    <ThemeProvider>
                        <PwaRegister />
                        <WebsiteTracker />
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
                    </ThemeProvider>
                    <Analytics />
                    <SpeedInsights />
                    <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

                </body>
        </html>
    );
}
