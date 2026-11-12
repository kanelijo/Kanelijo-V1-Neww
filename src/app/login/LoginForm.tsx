'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { signInAction } from './actions'
import GoogleAuthButton from '@/components/auth/GoogleAuthButton'
import SubmitButton from '@/components/ui/SubmitButton'

export default function LoginForm() {
    const searchParams = useSearchParams()
    const message = searchParams.get('message')
    const nextUrl = searchParams.get('next') || '/dashboard'
    const isReferralIntent = nextUrl.includes('referral')
    const [showPassword, setShowPassword] = useState(false)

    return (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/80 shadow-sm">
            {isReferralIntent && (
                <div className="mb-5 p-3.5 bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200/80 rounded-2xl flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#E83A30] to-[#F0994E] flex items-center justify-center text-white flex-shrink-0">
                        <i className="fa-solid fa-gift text-sm" />
                    </div>
                    <div className="text-xs">
                        <p className="font-extrabold text-orange-950 uppercase tracking-wider text-[11px]">Kanelijo Referral Program</p>
                        <p className="text-orange-900/80 mt-0.5 font-medium leading-relaxed">
                            Log in to activate your Ambassador perks and earn guaranteed UPI payouts.
                        </p>
                    </div>
                </div>
            )}

            <div className="text-center mb-6">
                <h2 className="text-2xl font-serif text-[#111111] tracking-tight">Welcome back</h2>
                <p className="text-xs text-stone-500 mt-1">Log in to manage your rooms, properties &amp; saved listings</p>
            </div>

            <div className="w-full flex flex-col gap-5">
                <GoogleAuthButton text="Continue with Google" next={nextUrl} />

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-stone-200" />
                    </div>
                    <div className="relative flex justify-center text-[11px]">
                        <span className="px-3 bg-white text-stone-400 font-bold uppercase tracking-wider">Or with email</span>
                    </div>
                </div>

                <form className="flex flex-col w-full gap-4 text-stone-700" action={signInAction}>
                    <input type="hidden" name="next" value={nextUrl} />

                    <div>
                        <label className="text-xs font-bold text-stone-700 mb-1.5 block uppercase tracking-wide" htmlFor="email">
                            Email
                        </label>
                        <div className="relative">
                            <i className="fa-solid fa-envelope text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-sm" />
                            <input
                                id="email"
                                className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E83A30]/30 focus:border-[#E83A30] focus:bg-white transition-all text-stone-900 font-medium"
                                name="email"
                                type="email"
                                placeholder="you@example.com"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-stone-700 mb-1.5 block uppercase tracking-wide" htmlFor="password">
                            Password
                        </label>
                        <div className="relative">
                            <i className="fa-solid fa-lock text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-sm" />
                            <input
                                id="password"
                                className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E83A30]/30 focus:border-[#E83A30] focus:bg-white transition-all text-stone-900 font-medium"
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                placeholder="••••••••"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((p) => !p)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 text-xs p-1"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
                            </button>
                        </div>
                    </div>

                    <SubmitButton
                        className="bg-[#111111] hover:bg-[#E83A30] text-white font-bold text-sm rounded-full px-5 py-3 mt-1 w-full transition-colors shadow-sm"
                        pendingText="Signing in..."
                    >
                        Sign In
                    </SubmitButton>

                    {message && (
                        <p className="p-3 bg-red-50 text-red-600 border border-red-100 text-center rounded-xl text-xs font-bold">
                            {message}
                        </p>
                    )}
                </form>

                <div className="text-center text-xs text-stone-500 font-medium">
                    Don&apos;t have an account?{' '}
                    <Link
                        href={`/signup${nextUrl !== '/dashboard' ? `?next=${encodeURIComponent(nextUrl)}` : ''}`}
                        className="text-[#E83A30] font-bold hover:underline"
                    >
                        Sign up free
                    </Link>
                </div>

                <div className="pt-4 border-t border-stone-100 text-center">
                    <Link
                        href="/quick-list"
                        className="inline-flex items-center justify-center w-full px-4 py-2.5 text-xs font-bold text-stone-800 bg-stone-50 border border-stone-200 hover:bg-stone-100 rounded-full transition-all"
                    >
                        ⚡ Quick List Without Account
                    </Link>
                </div>
            </div>
        </div>
    )
}
