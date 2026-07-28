'use client'

import { createClient } from '@/utils/supabase/client'
import { useState, useEffect, useMemo } from 'react'

export function useAuth() {
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const supabase = useMemo(() => createClient(), [])

    useEffect(() => {
        let mounted = true

        // Safety timeout: if auth check hasn't resolved in 5 seconds, force loading=false
        const timeout = setTimeout(() => {
            if (mounted && loading) {
                console.warn('useAuth: safety timeout — forcing loading=false')
                setLoading(false)
            }
        }, 5000)

        const getSession = async () => {
            try {
                const { data } = await supabase.auth.getSession()
                const session = data?.session ?? null
                const authUser = session?.user ?? null

                if (authUser) {
                    // Set user immediately so UI knows they are logged in
                    if (mounted) setUser(authUser)

                    // Then fetch role in background
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('role')
                        .eq('id', authUser.id)
                        .maybeSingle()

                    if (mounted) setUser({ ...authUser, role: profile?.role })
                } else {
                    if (mounted) setUser(null)
                }
            } catch (err) {
                console.error('useAuth getSession error:', err)
                if (mounted) setUser(null)
            } finally {
                if (mounted) setLoading(false)
            }
        }

        getSession()

        const authState = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                try {
                    const authUser = session?.user ?? null
                    if (authUser) {
                        // Set user immediately so UI knows they are logged in
                        if (mounted) setUser(authUser)

                        // Then fetch role in background
                        const { data: profile } = await supabase
                            .from('profiles')
                            .select('role')
                            .eq('id', authUser.id)
                            .maybeSingle()
                        if (mounted) setUser({ ...authUser, role: profile?.role })
                    } else {
                        if (mounted) setUser(null)
                    }
                } catch (err) {
                    console.error('useAuth onAuthStateChange error:', err)
                    if (mounted) setUser(null)
                } finally {
                    if (mounted) setLoading(false)
                }
            }
        )

        const subscription = authState?.data?.subscription

        return () => {
            mounted = false
            clearTimeout(timeout)
            if (subscription) subscription.unsubscribe()
        }
    }, [supabase])

    return { user, loading }
}
