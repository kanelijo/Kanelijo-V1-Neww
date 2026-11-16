'use client'

import { createClient } from '@/utils/supabase/client'
import { useState, useEffect, useMemo } from 'react'

// Global in-memory cache to deduplicate simultaneous role queries across components (e.g. Navbar + BottomNav)
const roleRequests = new Map<string, Promise<string | undefined>>()

function fetchRole(supabase: any, id: string): Promise<string | undefined> {
    if (!roleRequests.has(id)) {
        const promise = supabase
            .from('profiles')
            .select('role')
            .eq('id', id)
            .maybeSingle()
            .then(({ data }: any) => data?.role)
            .catch(() => undefined)
        roleRequests.set(id, promise)
    }
    return roleRequests.get(id)!
}

export function useAuth() {
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const supabase = useMemo(() => createClient(), [])

    useEffect(() => {
        let mounted = true

        // 1. Immediately try getSession for a fast initial load
        supabase.auth.getSession().then(({ data }) => {
            if (!mounted) return
            const authUser = data?.session?.user ?? null
            if (authUser) {
                setUser(authUser)
                // Fetch deduplicated role in background
                fetchRole(supabase, authUser.id).then((role) => {
                    if (mounted) setUser({ ...authUser, role })
                })
            }
        })

        // 2. Subscribe to real auth state changes — authoritative source
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                if (!mounted) return

                const authUser = session?.user ?? null
                if (authUser) {
                    setUser(authUser)
                    // Fetch deduplicated role in background
                    fetchRole(supabase, authUser.id).then((role) => {
                        if (mounted) setUser({ ...authUser, role })
                    })
                } else {
                    roleRequests.clear() // Clear cache on logout
                    setUser(null)
                }
                if (mounted) setLoading(false)
            }
        )

        // Safety fallback: unblock UI after 800ms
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
