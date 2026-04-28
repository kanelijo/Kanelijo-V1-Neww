import { ZenZaProvider } from '@/contexts/ZenZaContext'

export default function NetworkLayout({ children }: { children: React.ReactNode }) {
    return <ZenZaProvider>{children}</ZenZaProvider>
}
