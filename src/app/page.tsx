import HeroSection from "@/components/home/HeroSection";
import FeaturedSlideshow from "@/components/home/FeaturedSlideshow";
import FoundersHubFeature from "@/components/home/FoundersHubFeature";
import FeaturesHighlight from "@/components/home/FeaturesHighlight";
import ExpansionPlan from "@/components/home/ExpansionPlan";
import SupportSection from "@/components/home/SupportSection";
import { createClient } from "@/utils/supabase/server";
import Footer from "@/components/layout/Footer";
import FeedbackWidget from "@/components/layout/FeedbackWidget";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Kanelijo | Discover Premium Rooms, Hostels & PGs in Sehore",
    description: "Find the best rooms, PGs, and hostels in Sehore. Zero brokerage, verified listings, and direct contact with owners. Built for students.",
};

export default async function Home() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    return (
        <div className="flex flex-col min-h-screen bg-[#FAFAFA] relative z-0">
            {/* Top Light Animated Gradient */}
            <div className="absolute top-0 inset-x-0 h-[800px] overflow-hidden -z-10 pointer-events-none">
                <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-[100%] bg-gradient-to-br from-orange-200/40 to-[#E83A30]/10 blur-[120px] animate-pulse-slow"></div>
                <div className="absolute top-[10%] -right-[10%] w-[60%] h-[80%] rounded-[100%] bg-gradient-to-bl from-orange-100/60 to-red-200/40 blur-[150px]"></div>
                <div className="absolute top-[40%] left-[20%] w-[40%] h-[40%] rounded-[100%] bg-gradient-to-r from-white/80 to-transparent blur-[80px]"></div>
            </div>

            <HeroSection isLoggedIn={!!user} />

            {/* Each section is wrapped in a padded container with 3D card elevation */}
            <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
                <div className="section-card overflow-hidden">
                    <FeaturedSlideshow />
                </div>
                <FoundersHubFeature />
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
