import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Sign Up — Create Your Free Kanelijo Account',
    description: 'Create a free Kanelijo account to save rooms, contact owners directly, and list your properties with zero brokerage.',
    keywords: ['kanelijo signup', 'create account', 'register kanelijo', 'free account'],
    alternates: { canonical: 'https://kanelijo.com/signup' },
    openGraph: {
        title: 'Sign Up Free | Kanelijo',
        description: 'Join thousands of students and owners on Kanelijo. Free to browse, free to list.',
    },
}

export default function SignupLayout({ children }: { children: React.ReactNode }) {
    return children
}
