import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'List Your Room — Free for First 2 Listings',
    description: 'List your room, PG, or hostel on Kanelijo for free. Reach hundreds of students looking for housing. First 2 listings are absolutely free.',
    keywords: ['list room', 'list pg', 'list hostel', 'property listing', 'kanelijo listing', 'free room listing'],
    alternates: { canonical: 'https://kanelijo.com/list-room' },
    openGraph: {
        title: 'List Your Room Free | Kanelijo',
        description: 'First 2 room listings are free. Connect with students directly, zero brokerage.',
    },
}

export default function ListRoomLayout({ children }: { children: React.ReactNode }) {
    return children
}
