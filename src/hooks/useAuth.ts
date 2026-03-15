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
            const { data: { session } } = await supabase.auth.getSession()
            const authUser = session?.user ?? null
            
            if (authUser) {
                // Fetch profile with role
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('role')
                    .eq('id', authUser.id)
                    .single()
                
                setUser({ ...authUser, role: profile?.role })
            } else {
                setUser(null)
            }
            setLoading(false)
        }

        getSession()

        // Listen for changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                const authUser = session?.user ?? null
                if (authUser) {
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('role')
                        .eq('id', authUser.id)
                        .single()
                    setUser({ ...authUser, role: profile?.role })
                } else {
                    setUser(null)
                }
                setLoading(false)
            }
        )

        return () => subscription.unsubscribe()
    }, [])

    return { user, loading }
}
