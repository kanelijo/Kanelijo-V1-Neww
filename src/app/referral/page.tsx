'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { createClient } from '@/utils/supabase/client'
import ReferralRegistration from './ReferralRegistration'
import ReferralDashboard from './ReferralDashboard'
import Link from 'next/link'

export default function ReferralPage() {
    const router = useRouter()
    const { user, loading: authLoading } = useAuth()
    const [referrerProfile, setReferrerProfile] = useState<any>(null)
    const [dbLoading, setDbLoading] = useState(false)
    const [profileChecked, setProfileChecked] = useState(false)
    const supabase = useMemo(() => createClient(), [])

    const userId = user?.id ?? null

    useEffect(() => {
        // Only run once auth is fully resolved
        if (authLoading) return

        // If no user after auth resolves, redirect to login with referral target
        if (!userId) {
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
                    .eq('user_id', userId)
                    .maybeSingle()

                if (refData) {
                    const { data: profData } = await supabase
                        .from('profiles')
                        .select('full_name, profile_image, phone')
                        .eq('id', userId)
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
    }, [authLoading, userId, supabase, router])

    const handleGoogleLogin = async () => {
        const origin = window.location.origin
        await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${origin}/auth/callback?next=${encodeURIComponent('/dashboard?tab=referral')}`,
            },
        })
    }

    // ── Loading state: auth not yet resolved OR profile fetch in progress ──
    if (authLoading || dbLoading || (user && !profileChecked)) {
        return (
            <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center bg-[var(--bg-canvas)] p-4">
                <div className="text-center">
                    <div className="relative w-11 h-11 mx-auto mb-3">
                        <div className="w-11 h-11 rounded-full border-[3px] border-[var(--border-subtle)] border-t-[#FF9F0A] animate-spin" />
                    </div>
                    <p className="text-[var(--text-secondary)] font-medium text-xs">Checking authentication &amp; referral status...</p>
                </div>
            </div>
        )
    }

    // ── No user confirmed after auth resolved → Fallback while redirecting ──
    if (!user) {
        const nextUrl = encodeURIComponent('/dashboard?tab=referral')
        return (
            <div className="min-h-[calc(100vh-3.5rem)] bg-[var(--bg-canvas)] flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-[var(--bg-surface)] rounded-2xl p-6 sm:p-8 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                    <div className="text-center mb-6">
                        <div className="w-14 h-14 rounded-xl bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 flex items-center justify-center mx-auto mb-3">
                            <span className="text-2xl">🤝</span>
                        </div>
                        <span className="inline-block px-3 py-1 rounded-full bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 text-[#FF9F0A] text-[11px] font-semibold uppercase tracking-wider mb-2">
                            Kanelijo Ambassador Program
                        </span>
                        <h1 className="text-2xl font-semibold text-[var(--text-primary)] tracking-[-0.025em]">Earn Cash Payouts</h1>
                        <p className="text-[var(--text-secondary)] text-xs sm:text-sm mt-1.5 leading-relaxed">
                            Sign in or create an account to activate your ambassador dashboard and earn guaranteed UPI payouts!
                        </p>
                    </div>

                    <div className="space-y-3">
                        <button
                            onClick={handleGoogleLogin}
                            className="w-full h-10 flex items-center justify-center gap-2.5 bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] hover:opacity-90 font-semibold rounded-full px-5 transition-all active:scale-[0.98] text-xs"
                        >
                            <i className="fa-brands fa-google text-sm" aria-hidden="true" />
                            Continue with Google
                        </button>

                        <div className="grid grid-cols-2 gap-2.5 pt-1">
                            <Link
                                href={`/login?next=${nextUrl}`}
                                className="h-9 flex items-center justify-center px-4 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] font-semibold rounded-full text-xs transition-colors"
                            >
                                Log In
                            </Link>
                            <Link
                                href={`/signup?next=${nextUrl}`}
                                className="h-9 flex items-center justify-center px-4 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-semibold rounded-full text-xs transition-all"
                            >
                                Sign Up
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    // ── User is logged in but no referrer profile → show registration form ──
    if (!referrerProfile) {
        return (
            <ReferralRegistration 
                user={user} 
                onComplete={(newProfile: any) => setReferrerProfile(newProfile)} 
            />
        )
    }

    // ── User is logged in AND has referrer profile → show dashboard ──
    return (
        <ReferralDashboard 
            user={user} 
            profile={referrerProfile} 
            setProfile={setReferrerProfile} 
        />
    )
}
