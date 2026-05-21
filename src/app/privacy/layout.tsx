import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Privacy Policy — Kanelijo',
    description: 'Read how Kanelijo collects, uses, and protects your personal information. Our privacy policy covers data handling for all users.',
    keywords: ['kanelijo privacy', 'privacy policy', 'data protection', 'kanelijo data'],
    alternates: { canonical: 'https://kanelijo.com/privacy' },
}

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
    return children
}
