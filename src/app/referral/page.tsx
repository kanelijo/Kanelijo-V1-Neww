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

    useEffect(() => {
        // Only run once auth is fully resolved
        if (authLoading) return

        // If no user after auth resolves, redirect to login with referral target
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

    // ── Loading state: auth not yet resolved OR profile fetch in progress ──
    if (authLoading || dbLoading || (user && !profileChecked)) {
        return (
            <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center bg-gray-50/60 p-4">
                <div className="text-center">
                    <div className="relative w-12 h-12 mx-auto mb-4">
                        <div className="w-12 h-12 rounded-full border-4 border-orange-100 border-t-[#E83A30] animate-spin" />
                    </div>
                    <p className="text-gray-600 font-semibold text-sm">Checking authentication & referral status...</p>
                </div>
            </div>
        )
    }

    // ── No user confirmed after auth resolved → Fallback while redirecting ──
    if (!user) {
        const nextUrl = encodeURIComponent('/dashboard?tab=referral')
        return (
            <div className="min-h-[calc(100vh-3.5rem)] bg-gradient-to-b from-orange-50/40 via-white to-gray-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-6 sm:p-8 border border-gray-100">
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-100 to-red-50 flex items-center justify-center mx-auto mb-3 shadow-inner">
                            <span className="text-3xl">🤝</span>
                        </div>
                        <span className="inline-block px-3 py-1 rounded-full bg-orange-100/70 text-[#E83A30] text-[11px] font-black uppercase tracking-wider mb-2">
                            Kanelijo Ambassador Program
                        </span>
                        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Earn Cash Payouts</h1>
                        <p className="text-gray-500 text-xs sm:text-sm mt-1.5 leading-relaxed">
                            Sign in or create an account to activate your ambassador dashboard and earn guaranteed UPI payouts!
                        </p>
                    </div>

                    <div className="space-y-3">
                        <button
                            onClick={handleGoogleLogin}
                            className="w-full flex items-center justify-center gap-3 bg-gray-900 hover:bg-black text-white font-bold rounded-2xl px-5 py-3.5 transition-all shadow-md active:scale-[0.98] text-sm"
                        >
                            <i className="fa-brands fa-google text-lg text-white" aria-hidden="true" />
                            Continue with Google
                        </button>

                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <Link
                                href={`/login?next=${nextUrl}`}
                                className="flex items-center justify-center py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-2xl text-xs transition-colors"
                            >
                                Log In
                            </Link>
                            <Link
                                href={`/signup?next=${nextUrl}`}
                                className="flex items-center justify-center py-3 px-4 bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-2xl text-xs transition-colors"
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
