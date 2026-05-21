import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Join the Kanelijo Team — Open Roles & Opportunities',
    description: 'Join the team building India\'s student-first housing platform. Open roles: City Ambassador, Frontend Developer, Social Media, Student Advisor.',
    keywords: ['kanelijo careers', 'join kanelijo', 'kanelijo team', 'student startup jobs', 'city ambassador'],
    alternates: { canonical: 'https://kanelijo.com/join' },
    openGraph: {
        title: 'Join the Kanelijo Team',
        description: 'Help us build something students will remember. Open roles available now.',
    },
}

export default function JoinLayout({ children }: { children: React.ReactNode }) {
    return children
}
