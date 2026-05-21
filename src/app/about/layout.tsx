import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'About Kanelijo — Our Mission & Team',
    description: 'Kanelijo is on a mission to simplify student housing across India. Learn about our story, values, and the team behind the platform.',
    keywords: ['about kanelijo', 'kanelijo team', 'student housing platform', 'kanelijo mission'],
    alternates: { canonical: 'https://kanelijo.com/about' },
    openGraph: {
        title: 'About Kanelijo — Our Mission & Team',
        description: 'Learn about Kanelijo, the student-first platform for verified rooms, libraries, and more.',
    },
}

export default function AboutLayout({ children }: { children: React.ReactNode }) {
    return children
}
