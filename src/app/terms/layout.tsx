import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Terms of Service — Kanelijo',
    description: 'Read the Terms of Service for Kanelijo. Understand your rights and responsibilities when using our platform for rooms, libraries, and student services.',
    keywords: ['kanelijo terms', 'terms of service', 'kanelijo legal', 'user agreement'],
    alternates: { canonical: 'https://kanelijo.com/terms' },
}

export default function TermsLayout({ children }: { children: React.ReactNode }) {
    return children
}
