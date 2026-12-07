'use client'

import { useEffect, useRef } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

export default function ProfileCompletionGate({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const pathname = usePathname()
    const isCheckingRef = useRef(false)

    useEffect(() => {
        // Only run check on action routes to avoid hitting Supabase on every public page navigation
        const isActionRoute = 
            pathname.startsWith('/dashboard') || 
            pathname.startsWith('/list-') || 
            pathname.startsWith('/become-a-host') ||
            pathname.startsWith('/booking')

        if (!isActionRoute) return

        // Skip check on the completion page itself and auth routes
        if (
            pathname === '/complete-profile' ||
            pathname === '/login' ||
            pathname === '/signup' ||
            pathname === '/verify-otp' ||
            pathname.startsWith('/dev') ||
            pathname.startsWith('/auth/')
        ) {
            return
        }

        const supabase = createClient()

        const checkProfile = async () => {
            if (isCheckingRef.current) return
            isCheckingRef.current = true

            try {
                const { data } = await supabase.auth.getSession()
                const session = data?.session ?? null

                if (!session?.user) return // Not logged in, nothing to check

                const userMeta = session.user.user_metadata

                // Referrers are always complete
                if (userMeta?.role === 'referrer') return

                // Check profile in database
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('phone, role')
                    .eq('id', session.user.id)
                    .maybeSingle()

                if (profile?.role === 'referrer') return

                // Check if user has a valid 10-digit phone number in profile or auth metadata
                const phoneInProfile = profile?.phone ? String(profile.phone).replace(/\D/g, '') : ''
                const phoneInMeta = userMeta?.phone ? String(userMeta.phone).replace(/\D/g, '') : ''
                const hasPhone = phoneInProfile.length >= 10 || phoneInMeta.length >= 10

                // If user already has a phone, profile is 100% complete!
                if (hasPhone) return

                // If phone is missing, only redirect on protected/action routes
                // (Never interrupt casual browsing on public pages like /, /rooms, /properties, /blog)
                const isActionRoute = 
                    pathname.startsWith('/dashboard') || 
                    pathname.startsWith('/list-') || 
                    pathname.startsWith('/become-a-host') ||
                    pathname.startsWith('/booking')

                if (isActionRoute) {
                    router.push(`/complete-profile?next=${encodeURIComponent(pathname)}`)
                }
            } catch (err) {
                console.error('[ProfileCompletionGate] Error:', err)
                // Fail-safe: never block the user on errors
            } finally {
                isCheckingRef.current = false
            }
        }

        checkProfile()
    }, [pathname, router])

    // ALWAYS render children immediately — never block page render
    return <>{children}</>
}
