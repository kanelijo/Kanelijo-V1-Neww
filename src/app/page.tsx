import dynamic from "next/dynamic";
import Link from "next/link";
import { Metadata } from "next";
import { Bookmark, Compass, MessageCircle, PlusSquare } from "lucide-react";
import HeroSection from "@/components/home/HeroSection";
import ReferralPromo from "@/components/home/ReferralPromo";
import Footer from "@/components/layout/Footer";
import FeedbackWidget from "@/components/layout/FeedbackWidget";

const FeaturedSlideshow = dynamic(() => import("@/components/home/FeaturedSlideshow"));
const SupportSection = dynamic(() => import("@/components/home/SupportSection"));

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Kanelijo — Rooms, Properties, Student Libraries & Financing",
  description:
    "Zero-brokerage rooms, verified properties, study libraries, and student essentials across India.",
  alternates: { canonical: "https://www.kanelijo.com" },
};

const SIDEBAR_LINKS = [
  { href: "/", label: "Discover", Icon: Compass, active: true },
  { href: "/dashboard?tab=properties", label: "Saved", Icon: Bookmark, active: false },
  { href: "/quick-list", label: "List a space", Icon: PlusSquare, active: false },
  { href: "/contact", label: "Chat", Icon: MessageCircle, active: false },
] as const;

export default async function Home() {
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": "https://www.kanelijo.com/#localbusiness",
    name: "Kanelijo",
    description:
      "Zero-brokerage rooms, verified properties, personal financing guidance, and student essentials across India.",
    url: "https://www.kanelijo.com",
    logo: "https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png",
    priceRange: "₹500 - ₹50000000",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Sehore",
      addressRegion: "Madhya Pradesh",
      addressCountry: "IN",
      postalCode: "466001",
    },
    areaServed: ["India"],
    serviceType: [
      "Rooms",
      "PG Rooms",
      "Real Estate",
      "Properties",
      "Plots",
      "Libraries",
      "Personal Financing",
    ],
  };

  return (
    <div className="flex flex-col min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16">
        <div className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
          {/* Minimal Left Sidebar matching reference layout */}
          <aside
            aria-label="Workspace shortcuts"
            className="hidden md:flex flex-col w-44 lg:w-48 shrink-0 space-y-1 sticky top-24"
          >
            {SIDEBAR_LINKS.map((item) => {
              const Icon = item.Icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors ${
                    item.active
                      ? "bg-[#F8EAE3] dark:bg-[#261D18] text-[#9A3F23] dark:text-[#E89B82] font-medium"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </aside>

          {/* Clean Main Discover Feed */}
          <div className="flex-1 min-w-0 w-full space-y-8">
            <HeroSection />
            <FeaturedSlideshow />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <ReferralPromo />
              <SupportSection />
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <FeedbackWidget />
    </div>
  );
}
