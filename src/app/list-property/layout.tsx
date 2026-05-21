import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'List Your Property — Homes, Plots & Halls | Kanelijo',
    description: 'List your home, plot, or commercial hall on Kanelijo. Reach buyers and renters directly with zero brokerage.',
    keywords: ['list property', 'sell home', 'rent plot', 'commercial hall listing', 'kanelijo property'],
    alternates: { canonical: 'https://kanelijo.com/list-property' },
    openGraph: {
        title: 'List Your Property | Kanelijo',
        description: 'Sell or rent your property directly to buyers. Zero brokerage, instant listing.',
    },
}

export default function ListPropertyLayout({ children }: { children: React.ReactNode }) {
    return children
}
