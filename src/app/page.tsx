import HeroSection from "@/components/home/HeroSection";
import FeaturedSlideshow from "@/components/home/FeaturedSlideshow";
import FeaturesHighlight from "@/components/home/FeaturesHighlight";
import ExpansionPlan from "@/components/home/ExpansionPlan";
import SupportSection from "@/components/home/SupportSection";
import { createClient } from "@/utils/supabase/server";
import Footer from "@/components/layout/Footer";
import FeedbackWidget from "@/components/layout/FeedbackWidget";

export default async function Home() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    return (
        <div className="flex flex-col min-h-screen animated-gradient-bg">
            <HeroSection isLoggedIn={!!user} />

            {/* Each section is wrapped in a padded container with 3D card elevation */}
            <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
                <div className="section-card overflow-hidden">
                    <FeaturedSlideshow />
                </div>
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
