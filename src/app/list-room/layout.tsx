import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'List Your Room — 100% Free Forever',
    description: 'List your room, PG, or hostel on Kanelijo 100% free forever. Reach students and seekers directly with zero brokerage.',
    keywords: ['list room', 'list pg', 'list hostel', 'property listing', 'kanelijo listing', 'free room listing'],
    alternates: { canonical: 'https://kanelijo.com/list-room' },
    openGraph: {
        title: 'List Your Room 100% Free | Kanelijo',
        description: 'Room and property listings are 100% free forever. Connect directly with seekers, zero brokerage.',
    },
}

export default function ListRoomLayout({ children }: { children: React.ReactNode }) {
    return children
}
