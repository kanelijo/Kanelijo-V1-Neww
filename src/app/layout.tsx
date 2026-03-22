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
});

const lobster = Lobster({
    weight: "400",
    subsets: ["latin"],
    variable: "--font-lobster",
});

export const metadata: Metadata = {
    title: "Kanelijo | Discover Rooms & Amenities",
    description: "Find the best rooms and nearby amenities like libraries, shops, and coaching centers easily. Verified listings for students and professionals.",
    keywords: ["rooms for rent", "pg near me", "hostels", "libraries", "sehore rooms", "kanelijo", "student housing"],
    metadataBase: new URL('https://kanelijo.com'),
    alternates: {
        canonical: '/',
    },
    openGraph: {
        title: "Kanelijo | Discover Rooms & Amenities",
        description: "Find the best rooms and nearby amenities like libraries, shops, and coaching centers.",
        url: 'https://kanelijo.com',
        siteName: 'Kanelijo',
        locale: 'en_IN',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: "Kanelijo | Discover Rooms & Amenities",
        description: "Find the best rooms and nearby amenities.",
    },
    icons: {
        icon: "/favicon-round.png"
    },
    manifest: "/manifest.json",
};

import NextTopLoader from 'nextjs-toploader';

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={`${poppins.variable} ${lobster.variable} antialiased flex flex-col min-h-screen bg-gray-50`}>
                <NextTopLoader color="#E83A30" showSpinner={false} />
                <ProfileCompletionGate>
                    <Navbar />
                    <main className="flex-grow pt-20">
                        {children}
                    </main>
                    <Footer />
                </ProfileCompletionGate>
                <AppPromoBanner />
                <FeedbackWidget />
                <Analytics />
                <SpeedInsights />
            </body>
        </html>
    );
}
