'use client'

import { createClient } from '@/utils/supabase/client'
import { useState, useEffect, useMemo } from 'react'

export function useAuth() {
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const supabase = useMemo(() => createClient(), [])

    useEffect(() => {
        let mounted = true

        // 1. Immediately try getSession for a fast initial load
        //    This is fine to read from localStorage/cookie synchronously
        supabase.auth.getSession().then(({ data }) => {
            if (!mounted) return
            const authUser = data?.session?.user ?? null
            if (authUser) {
                setUser(authUser)
                // Fetch role in background
                supabase
                    .from('profiles')
                    .select('role')
                    .eq('id', authUser.id)
                    .maybeSingle()
                    .then(({ data: profile }) => {
                        if (mounted) setUser({ ...authUser, role: profile?.role })
                    })
            }
            // Don't setLoading(false) here — let onAuthStateChange handle it
            // because getSession can return stale data before the token is refreshed
        })

        // 2. Subscribe to real auth state changes — this is the authoritative source
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                if (!mounted) return

                const authUser = session?.user ?? null
                if (authUser) {
                    setUser(authUser)
                    // Fetch role in background
                    supabase
                        .from('profiles')
                        .select('role')
                        .eq('id', authUser.id)
                        .maybeSingle()
                        .then(({ data: profile }) => {
                            if (mounted) setUser({ ...authUser, role: profile?.role })
                        })
                } else {
                    setUser(null)
                }
                // Auth state is now fully resolved
                if (mounted) setLoading(false)
            }
        )

        // Safety fallback: if onAuthStateChange never fires (network issue), 
        // unblock UI after 800ms — Supabase auth state resolves in <200ms from local storage
        const fallback = setTimeout(() => {
            if (mounted) setLoading(false)
        }, 800)

        return () => {
            mounted = false
            clearTimeout(fallback)
            subscription.unsubscribe()
        }
    }, [supabase])

    return { user, loading }
}
