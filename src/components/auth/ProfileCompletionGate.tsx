'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

export default function ProfileCompletionGate({ children }: { children: React.ReactNode }) {
    const [isChecking, setIsChecking] = useState(true)
    const [isComplete, setIsComplete] = useState(true)
    const router = useRouter()
    const pathname = usePathname()
    const supabase = createClient()

    useEffect(() => {
        const checkProfileStatus = async () => {
            // Only enforce this if they are NOT on the completion page itself, and not logging out
            if (pathname === '/complete-profile' || pathname.startsWith('/auth/')) {
                setIsChecking(false)
                return
            }

            const { data: { session } } = await supabase.auth.getSession()
            
            if (session?.user) {
                // Fetch user profile from database
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('phone, role')
                    .eq('id', session.user.id)
                    .single()
                
                // If profile exists but is missing critical enforced data (e.g. from Google OAuth)
                if (profile && (!profile.phone || !profile.role)) {
                    setIsComplete(false)
                    router.push('/complete-profile')
                } else {
                    setIsComplete(true)
                }
            } else {
                // Not logged in, can browse freely
                setIsComplete(true)
            }
            
            setIsChecking(false)
        }

        checkProfileStatus()
    }, [pathname, router, supabase])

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
