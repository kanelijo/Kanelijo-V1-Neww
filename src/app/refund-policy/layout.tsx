import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Refund & Cancellation Policy — Kanelijo',
    description: 'Understand Kanelijo\'s refund and cancellation policy for listing fees and premium subscriptions.',
    keywords: ['kanelijo refund', 'cancellation policy', 'kanelijo refund policy'],
    alternates: { canonical: 'https://kanelijo.com/refund-policy' },
}

export default function RefundPolicyLayout({ children }: { children: React.ReactNode }) {
    return children
}
