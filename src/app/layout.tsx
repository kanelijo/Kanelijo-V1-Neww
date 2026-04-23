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
    title: "Kanelijo | Premium Rooms, PGs, and Hostels in Sehore",
    description: "Discover Sehore's premier platform for premium rooms, hostels, tiffins, and student living. Find a place that actually feels like home.",
    keywords: ["rooms for rent", "pg near me", "hostels", "libraries", "sehore rooms", "kanelijo", "student housing", "premium living"],
    metadataBase: new URL('https://kanelijo.com'),
    alternates: {
        canonical: '/',
    },
    openGraph: {
        title: "Kanelijo | Premium Rooms, PGs & Deals in Sehore",
        description: "Sehore's premier platform for premium rooms, hostels, and student living. Find a place that actually feels like home.",
        url: 'https://kanelijo.com',
        siteName: 'Kanelijo',
        locale: 'en_IN',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: "Kanelijo | Premium Rooms & PGs",
        description: "Find a place that actually feels like home.",
    },
    icons: {
        icon: "/favicon-round.png"
    },
    manifest: "/manifest.json",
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
