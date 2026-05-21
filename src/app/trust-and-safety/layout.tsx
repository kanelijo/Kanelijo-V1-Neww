import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Trust & Safety — Kanelijo',
    description: 'Learn how Kanelijo keeps students and owners safe with verified listings, identity checks, and scam prevention measures.',
    keywords: ['kanelijo safety', 'verified listings', 'safe housing', 'scam prevention', 'trust kanelijo'],
    alternates: { canonical: 'https://kanelijo.com/trust-and-safety' },
    openGraph: {
        title: 'Trust & Safety | Kanelijo',
        description: 'Every listing is verified. Every owner is checked. Learn how we keep you safe.',
    },
}

export default function TrustSafetyLayout({ children }: { children: React.ReactNode }) {
    return children
}
