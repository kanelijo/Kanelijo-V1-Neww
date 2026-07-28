'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

export default function ProfileCompletionGate({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const pathname = usePathname()

    useEffect(() => {
        // Skip check on the completion page itself and auth routes
        if (pathname === '/complete-profile' || pathname.startsWith('/auth/')) {
            return
        }

        const supabase = createClient()

        const checkProfile = async () => {
            try {
                const { data } = await supabase.auth.getSession()
                const session = data?.session ?? null

                if (!session?.user) return // Not logged in, nothing to check

                const { data: profile } = await supabase
                    .from('profiles')
                    .select('phone, role')
                    .eq('id', session.user.id)
                    .maybeSingle()

                // Referrers are always considered complete
                if (profile?.role === 'referrer') return

                // If profile exists but missing phone or role, redirect to complete-profile
                if (profile && (!profile.phone || !profile.role)) {
                    router.push('/complete-profile')
                }
            } catch (err) {
                console.error('ProfileCompletionGate error:', err)
                // Fail-safe: never block the user
            }
        }

        checkProfile()
    }, [pathname, router])

    // ALWAYS render children immediately — never block page render
    return <>{children}</>
}
