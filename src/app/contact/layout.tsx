import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Contact Kanelijo — Get in Touch',
    description: 'Have a question about a listing, need help, or want to partner with us? Contact the Kanelijo team via email, phone, or WhatsApp.',
    keywords: ['contact kanelijo', 'kanelijo support', 'kanelijo phone number', 'kanelijo email', 'kanelijo whatsapp'],
    alternates: { canonical: 'https://kanelijo.com/contact' },
    openGraph: {
        title: 'Contact Kanelijo — Get in Touch',
        description: 'Reach out to the Kanelijo team for support, partnerships, or feedback.',
    },
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
    return children
}
