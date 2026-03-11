import HeroSection from "@/components/home/HeroSection";
import FeaturedSlideshow from "@/components/home/FeaturedSlideshow";
import FeaturesHighlight from "@/components/home/FeaturesHighlight";
import ExpansionPlan from "@/components/home/ExpansionPlan";
import SupportSection from "@/components/home/SupportSection";

export default function Home() {
    return (
        <div className="flex flex-col min-h-screen">
            <HeroSection />
            <FeaturedSlideshow />
            <FeaturesHighlight />
            <ExpansionPlan />
            <SupportSection />
        </div>
    );
}
