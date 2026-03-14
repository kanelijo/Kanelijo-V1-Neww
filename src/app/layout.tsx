import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProfileCompletionGate from "@/components/auth/ProfileCompletionGate";

export const metadata: Metadata = {
    title: "Kanelijo | Discover Rooms & Amenities",
    description: "Find the best rooms and nearby amenities like libraries, shops, and coaching centers.",
};

const poppins = Poppins({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
    variable: "--font-poppins",
});

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={`${poppins.className} antialiased flex flex-col min-h-screen animated-gradient-bg`}>
                <ProfileCompletionGate>
                    <Navbar />
                    <main className="flex-grow pt-20">
                        {children}
                    </main>
                    <Footer />
                </ProfileCompletionGate>
            </body>
        </html>
    );
}
