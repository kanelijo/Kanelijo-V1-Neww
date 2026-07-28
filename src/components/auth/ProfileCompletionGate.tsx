'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

export default function ProfileCompletionGate({ children }: { children: React.ReactNode }) {
    const [isChecking, setIsChecking] = useState(true)
    const [isComplete, setIsComplete] = useState(true)
    const router = useRouter()
    const pathname = usePathname()

    useEffect(() => {
        const supabase = createClient()
        const checkProfileStatus = async () => {
            // Only enforce this if they are NOT on the completion page itself, and not logging out
            if (pathname === '/complete-profile' || pathname.startsWith('/auth/')) {
                setIsChecking(false)
                return
            }

            try {
                const { data } = await supabase.auth.getSession()
                const session = data?.session ?? null
                
                if (session?.user) {
                    // Fetch user profile from database
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('phone, role')
                        .eq('id', session.user.id)
                        .maybeSingle()
                    
                    // If profile exists and is a referrer, they are automatically complete
                    if (profile && profile.role === 'referrer') {
                        setIsComplete(true)
                    } else if (profile && (!profile.phone || !profile.role)) {
                        // If standard profile is missing critical enforced data (e.g. from Google OAuth)
                        setIsComplete(false)
                        router.push('/complete-profile')
                    } else {
                        setIsComplete(true)
                    }
                } else {
                    // Not logged in, can browse freely
                    setIsComplete(true)
                }
            } catch (err) {
                console.error('Error checking profile status in gate:', err)
                setIsComplete(true) // Fail-safe: let user browse if DB check fails
            } finally {
                setIsChecking(false)
            }
        }

        checkProfileStatus()
    }, [pathname, router])

    // Wait for the check to finish before rendering protected content
    if (isChecking) {
        return null // Silently wait, or show a tiny spinner if preferred
    }

    // Do not render children if they are logged in but incomplete (prevents flashing content before redirect takes full effect)
    if (!isComplete && pathname !== '/complete-profile') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="w-8 h-8 rounded-full border-4 border-[#E83A30] border-t-transparent animate-spin"></div>
            </div>
        )
    }

    return <>{children}</>
}
