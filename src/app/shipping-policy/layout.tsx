import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Shipping & Delivery Policy — Kanelijo',
    description: 'Kanelijo is a digital platform. Learn about our shipping and delivery policy for digital services.',
    alternates: { canonical: 'https://kanelijo.com/shipping-policy' },
}

export default function ShippingPolicyLayout({ children }: { children: React.ReactNode }) {
    return children
}
