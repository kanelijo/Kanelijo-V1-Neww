import type { Metadata } from "next";
import CommunitiesClient from "@/components/communities/CommunitiesClient";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "WhatsApp Communities — Sehore & Bhopal | Kanelijo",
  description:
    "Join Kanelijo area-wise WhatsApp communities in Sehore (1 city-wide community) and Bhopal (locality-based communities) for verified rooms, properties, and student updates.",
  alternates: { canonical: "https://www.kanelijo.com/communities" },
  openGraph: {
    title: "Kanelijo WhatsApp Communities — Sehore & Bhopal",
    description:
      "Find your area-wise Kanelijo WhatsApp community in Sehore or Bhopal for direct room, property, and student updates.",
    url: "https://www.kanelijo.com/communities",
    type: "website",
  },
};

export default function CommunitiesPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[var(--bg-canvas)]">
      <div className="flex-1">
        <CommunitiesClient />
      </div>
      <Footer />
    </div>
  );
}
