import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CityCommunityView from "@/components/communities/CityCommunityView";
import Footer from "@/components/layout/Footer";
import { WHATSAPP_COMMUNITIES } from "@/lib/whatsapp-communities";

export function generateStaticParams() {
  return WHATSAPP_COMMUNITIES.map((city) => ({ city: city.id }));
}

export function generateMetadata({
  params,
}: {
  params: { city: string };
}): Metadata {
  const section = WHATSAPP_COMMUNITIES.find(
    (c) => c.id === params.city.toLowerCase()
  );

  if (!section) {
    return { title: "Community Not Found | Kanelijo" };
  }

  return {
    title: `${section.city} WhatsApp Communities | Kanelijo`,
    description: section.description,
    alternates: {
      canonical: `https://www.kanelijo.com/communities/${section.id}`,
    },
  };
}

export default function CityCommunityPage({
  params,
}: {
  params: { city: string };
}) {
  const section = WHATSAPP_COMMUNITIES.find(
    (c) => c.id === params.city.toLowerCase()
  );

  if (!section) {
    notFound();
  }

  return (
    <div className="flex flex-col min-h-screen bg-[var(--bg-canvas)]">
      <div className="flex-1">
        <CityCommunityView section={section} />
      </div>
      <Footer />
    </div>
  );
}
