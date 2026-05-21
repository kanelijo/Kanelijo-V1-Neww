import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Login — Kanelijo',
    description: 'Log in to your Kanelijo account to manage listings, save rooms, and connect with owners.',
    alternates: { canonical: 'https://kanelijo.com/login' },
    robots: { index: false, follow: true },
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
    return children
}
