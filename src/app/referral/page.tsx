'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { createClient } from '@/utils/supabase/client'
import ReferralRegistration from './ReferralRegistration'
import ReferralDashboard from './ReferralDashboard'
import Link from 'next/link'
import { Gift } from 'lucide-react'

export default function ReferralPage() {
    const router = useRouter()
    const { user, loading: authLoading } = useAuth()
    const [referrerProfile, setReferrerProfile] = useState<any>(null)
    const [dbLoading, setDbLoading] = useState(false)
    const [profileChecked, setProfileChecked] = useState(false)
    const supabase = useMemo(() => createClient(), [])

    useEffect(() => {
        if (authLoading) return

        if (!user) {
            setProfileChecked(true)
            router.push('/login?next=' + encodeURIComponent('/dashboard?tab=referral'))
            return
        }

        const fetchReferrerProfile = async () => {
            setDbLoading(true)
            try {
                const { data: refData } = await supabase
                    .from('referrer_profiles')
                    .select('*')
                    .eq('user_id', user.id)
                    .maybeSingle()

                if (refData) {
                    const { data: profData } = await supabase
                        .from('profiles')
                        .select('full_name, profile_image, phone')
                        .eq('id', user.id)
                        .maybeSingle()

                    setReferrerProfile({
                        ...refData,
                        profiles: profData || null
                    })
                } else {
                    setReferrerProfile(null)
                }
            } catch (err) {
                console.error('Error fetching referrer profile:', err)
                setReferrerProfile(null)
            } finally {
                setDbLoading(false)
                setProfileChecked(true)
            }
        }

        fetchReferrerProfile()
    }, [authLoading, user?.id, supabase, router])

    const handleGoogleLogin = async () => {
        const origin = window.location.origin
        await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${origin}/auth/callback?next=${encodeURIComponent('/dashboard?tab=referral')}`,
            },
        })
    }

    if (authLoading || dbLoading || (user && !profileChecked)) {
        return (
            <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center bg-[var(--bg-canvas)] p-4">
                <div className="text-center">
                    <div className="w-9 h-9 mx-auto mb-3 rounded-full border-2 border-[var(--border-subtle)] border-t-[#B24B2B] animate-spin" />
                    <p className="text-[var(--text-secondary)] font-medium text-xs">Checking referral status...</p>
                </div>
            </div>
        )
    }

    if (!user) {
        const nextUrl = encodeURIComponent('/dashboard?tab=referral')
        return (
            <div className="min-h-[calc(100vh-3.5rem)] bg-[var(--bg-canvas)] flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-[var(--bg-surface)] rounded-2xl p-6 sm:p-8 border border-[var(--border-subtle)]">
                    <div className="rounded-xl bg-[var(--tint-peach)] border border-[#D99B84]/30 p-5 mb-6 text-center">
                        <div className="w-11 h-11 rounded-xl bg-white/85 dark:bg-white/10 flex items-center justify-center mx-auto mb-3 text-[#B24B2B] dark:text-[#E07A5B]">
                            <Gift className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                        </div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-1">
                            Kanelijo referrals
                        </p>
                        <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-[-0.02em]">
                            Refer room owners
                        </h1>
                        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                            Know an owner with a room to list? Earn ₹5 for your first verified referral and ₹100 total at ten.
                        </p>
                    </div>

                    <div className="space-y-3">
                        <button
                            onClick={handleGoogleLogin}
                            className="w-full h-10 flex items-center justify-center gap-2.5 bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF] font-medium rounded-full px-5 transition-colors text-xs"
                        >
                            <i className="fa-brands fa-google text-sm" aria-hidden="true" />
                            Continue with Google
                        </button>

                        <div className="grid grid-cols-2 gap-2.5 pt-1">
                            <Link
                                href={`/login?next=${nextUrl}`}
                                className="h-9 flex items-center justify-center px-4 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] font-medium rounded-full text-xs transition-colors"
                            >
                                Log In
                            </Link>
                            <Link
                                href={`/signup?next=${nextUrl}`}
                                className="h-9 flex items-center justify-center px-4 bg-[#B24B2B] hover:bg-[#9C3F23] text-white font-medium rounded-full text-xs transition-colors"
                            >
                                Sign Up
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (!referrerProfile) {
        return (
            <ReferralRegistration
                user={user}
                onComplete={(newProfile: any) => setReferrerProfile(newProfile)}
            />
        )
    }

    return (
        <ReferralDashboard
            user={user}
            profile={referrerProfile}
            setProfile={setReferrerProfile}
        />
    )
}
