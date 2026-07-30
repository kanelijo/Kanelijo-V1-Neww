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
                const { data } = await supabase
                    .from('referrer_profiles')
                    .select('*, profiles(full_name, profile_image)')
                    .eq('user_id', user.id)
                    .maybeSingle()

                setReferrerProfile(data ?? null)
            } catch (err) {
                console.error('Error fetching referrer profile:', err)
                setReferrerProfile(null)
            } finally {
                setDbLoading(false)
                setProfileChecked(true)
            }
        }

        fetchReferrerProfile()
    }, [authLoading, user?.id])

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
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <svg className="animate-spin h-10 w-10 text-[#E83A30] mx-auto mb-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <p className="text-gray-500 font-medium">Loading Kanelijo Referrals...</p>
                </div>
            </div>
        )
    }

    // ── No user confirmed after auth resolved → show login screen ──
    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl shadow-gray-100 p-8 border border-gray-100">
                    <div className="text-center mb-8">
                        <span className="text-5xl block mb-4">🤝</span>
                        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Kanelijo Referral Program</h1>
                        <p className="text-gray-500 text-sm mt-2">
                            List rooms, complete milestone tiers, and earn direct payouts up to ₹100 per milestone verified!
                        </p>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 text-xs text-orange-800 space-y-2">
                            <p className="font-bold">✨ Program Earnings Ladder:</p>
                            <ul className="list-disc pl-4 space-y-1">
                                <li><strong>1 Verified Listing</strong>: Earn ₹5</li>
                                <li><strong>2 Verified Listings</strong>: Earn ₹10 total (Withdraw ₹5 instantly!)</li>
                                <li><strong>3 Verified Listings</strong>: Earn ₹12 total</li>
                                <li><strong>5 Verified Listings</strong>: Earn ₹25 total</li>
                                <li><strong>10 Verified Listings</strong>: Earn ₹100 total</li>
                            </ul>
                        </div>

                        <button
                            onClick={handleGoogleLogin}
                            className="w-full flex items-center justify-center gap-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold rounded-xl px-4 py-3.5 transition-all shadow-sm active:scale-[0.98]"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                            </svg>
                            Sign in with Google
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
