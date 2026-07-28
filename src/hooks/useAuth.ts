'use client'

import { createClient } from '@/utils/supabase/client'
import { useState, useEffect } from 'react'

export function useAuth() {
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        // Fetch initial session
        const getSession = async () => {
            try {
                const { data } = await supabase.auth.getSession()
                const session = data?.session ?? null
                const authUser = session?.user ?? null
                
                if (authUser) {
                    // Fetch profile with role
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('role')
                        .eq('id', authUser.id)
                        .maybeSingle()
                    
                    setUser({ ...authUser, role: profile?.role })
                } else {
                    setUser(null)
                }
            } catch (err) {
                console.error("Error fetching initial session:", err)
                setUser(null)
            } finally {
                setLoading(false)
            }
        }

        getSession()

        // Listen for changes
        const authState = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                try {
                    const authUser = session?.user ?? null
                    if (authUser) {
                        const { data: profile } = await supabase
                            .from('profiles')
                            .select('role')
                            .eq('id', authUser.id)
                            .maybeSingle()
                        setUser({ ...authUser, role: profile?.role })
                    } else {
                        setUser(null)
                    }
                } catch (err) {
                    console.error("Error in onAuthStateChange:", err)
                    setUser(null)
                } finally {
                    setLoading(false)
                }
            }
        )

        const subscription = authState?.data?.subscription

        return () => {
            if (subscription) subscription.unsubscribe()
        }
    }, [])

    return { user, loading }
}
