import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'List Education Service — Coaching & Tuition | Kanelijo',
    description: 'List your coaching centre, tuition class, or educational service on Kanelijo. Connect with students seeking quality education.',
    keywords: ['list coaching', 'tuition listing', 'coaching centre listing', 'kanelijo education'],
    alternates: { canonical: 'https://kanelijo.com/list-education' },
}

export default function ListEducationLayout({ children }: { children: React.ReactNode }) {
    return children
}
