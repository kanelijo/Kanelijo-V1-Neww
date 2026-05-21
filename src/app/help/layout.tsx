import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Help & Support — FAQs, Guides & Donations',
    description: 'Find answers to common questions about Kanelijo. Read our Student Guide, Owner Handbook, or support our mission with a donation.',
    keywords: ['kanelijo help', 'kanelijo faq', 'how to list room', 'kanelijo support', 'student guide', 'owner handbook'],
    alternates: { canonical: 'https://kanelijo.com/help' },
    openGraph: {
        title: 'Help & Support | Kanelijo',
        description: 'FAQs, student guides, owner handbooks, and ways to support Kanelijo.',
    },
}

export default function HelpLayout({ children }: { children: React.ReactNode }) {
    return children
}
