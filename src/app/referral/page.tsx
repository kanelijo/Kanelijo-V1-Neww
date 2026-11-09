'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { createClient } from '@/utils/supabase/client'
import ReferralRegistration from './ReferralRegistration'
import ReferralDashboard from './ReferralDashboard'

export default function ReferralPage() {
    const { user, loading: authLoading } = useAuth()
    const [referrerProfile, setReferrerProfile] = useState<any>(null)
    const [dbLoading, setDbLoading] = useState(false)
    // Track whether we have attempted to fetch the referrer profile at least once
    const [profileChecked, setProfileChecked] = useState(false)
    const supabase = useMemo(() => createClient(), [])

    useEffect(() => {
        // Only run once auth is fully resolved
        if (authLoading) return

        // If no user after auth resolves, nothing to fetch
        if (!user) {
            setProfileChecked(true)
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
                    // Explicitly fetch user profile from profiles table to ensure 100% reliable full_name and avatar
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
    }, [authLoading, user?.id, supabase])

    const handleGoogleLogin = async () => {
        const origin = window.location.origin
        await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${origin}/auth/callback?next=/referral`,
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
                    <p className="text-gray-600 font-semibold text-sm">Loading Kanelijo Ambassador...</p>
                </div>
            </div>
        )
    }

    // ── No user confirmed after auth resolved → show login screen ──
    if (!user) {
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
                            List rooms on Kanelijo, complete milestones, and get guaranteed payouts directly to your UPI!
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div className="bg-gradient-to-br from-orange-50/80 to-amber-50/50 border border-orange-100/80 rounded-2xl p-4 text-xs text-orange-950 space-y-2.5">
                            <p className="font-extrabold text-[13px] flex items-center gap-1.5 text-orange-900">
                                <span>⚡</span> Guaranteed Milestone Earnings:
                            </p>
                            <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-orange-900/90 pt-1">
                                <div className="bg-white/80 p-2.5 rounded-xl border border-orange-100/60">
                                    <span className="block text-gray-500 text-[10px]">1st Listing</span>
                                    <span className="text-emerald-600 font-black text-sm">₹5</span>
                                </div>
                                <div className="bg-white/80 p-2.5 rounded-xl border border-orange-100/60">
                                    <span className="block text-gray-500 text-[10px]">2nd Listing</span>
                                    <span className="text-emerald-600 font-black text-sm">₹10 total</span>
                                </div>
                                <div className="bg-white/80 p-2.5 rounded-xl border border-orange-100/60">
                                    <span className="block text-gray-500 text-[10px]">5th Listing</span>
                                    <span className="text-emerald-600 font-black text-sm">₹25 total</span>
                                </div>
                                <div className="bg-white/80 p-2.5 rounded-xl border border-orange-100/60">
                                    <span className="block text-gray-500 text-[10px]">10th Listing</span>
                                    <span className="text-emerald-600 font-black text-sm">₹100 total</span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleGoogleLogin}
                            className="w-full flex items-center justify-center gap-3 bg-gray-900 hover:bg-black text-white font-bold rounded-2xl px-5 py-4 transition-all shadow-lg shadow-gray-200 active:scale-[0.98] text-sm"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                            </svg>
                            Continue with Google
                        </button>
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
