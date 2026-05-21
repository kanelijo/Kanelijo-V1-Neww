import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'List Your Shop — Free on Kanelijo',
    description: 'List your stationery shop or student supply store on Kanelijo. Get discovered by hundreds of students daily.',
    keywords: ['list shop', 'stationery shop listing', 'kanelijo shop', 'student supplies listing'],
    alternates: { canonical: 'https://kanelijo.com/list-shop' },
}

export default function ListShopLayout({ children }: { children: React.ReactNode }) {
    return children
}
