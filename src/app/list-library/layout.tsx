import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'List Your Library — Free on Kanelijo',
    description: 'List your study library on Kanelijo for free. Reach hundreds of students looking for quiet study spaces with AC, Wi-Fi, and RO water.',
    keywords: ['list library', 'study library listing', 'kanelijo library', 'free library listing'],
    alternates: { canonical: 'https://kanelijo.com/list-library' },
    openGraph: {
        title: 'List Your Library Free | Kanelijo',
        description: 'Get discovered by students. Library listings are completely free on Kanelijo.',
    },
}

export default function ListLibraryLayout({ children }: { children: React.ReactNode }) {
    return children
}
