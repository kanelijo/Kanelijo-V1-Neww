'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Eye, EyeOff, Gift, Lock, Mail, Zap } from 'lucide-react'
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
        <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-6 sm:p-8">
            {isReferralIntent && (
                <div className="mb-5 p-3.5 bg-[var(--tint-peach)] border border-[#D99B84]/30 rounded-xl flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/85 dark:bg-white/10 flex items-center justify-center text-[#B24B2B] dark:text-[#E07A5B] flex-shrink-0">
                        <Gift className="w-4 h-4" />
                    </div>
                    <div className="text-xs">
                        <p className="font-semibold text-[var(--text-primary)]">Kanelijo referrals</p>
                        <p className="text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                            Log in to track your verified referrals and UPI payouts.
                        </p>
                    </div>
                </div>
            )}

            <div className="text-center mb-6">
                <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">Welcome back</h1>
                <p className="text-xs text-[var(--text-secondary)] mt-1">Sign in to manage your listings and inquiries</p>
            </div>

            <div className="w-full flex flex-col gap-5">
                <GoogleAuthButton text="Continue with Google" next={nextUrl} />

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-[var(--border-subtle)]" />
                    </div>
                    <div className="relative flex justify-center text-[11px]">
                        <span className="px-3 bg-[var(--bg-surface)] text-[var(--text-secondary)] font-medium uppercase tracking-wider">Or with email</span>
                    </div>
                </div>

                <form className="flex flex-col w-full gap-4" action={signInAction}>
                    <input type="hidden" name="next" value={nextUrl} />

                    <div>
                        <label className="text-[11px] font-semibold text-[var(--text-secondary)] mb-1.5 block uppercase tracking-wider" htmlFor="email">
                            Email
                        </label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                id="email"
                                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
                                name="email"
                                type="email"
                                placeholder="you@example.com"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-[11px] font-semibold text-[var(--text-secondary)] mb-1.5 block uppercase tracking-wider" htmlFor="password">
                            Password
                        </label>
                        <div className="relative">
                            <Lock className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                id="password"
                                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                placeholder="••••••••"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((p) => !p)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1 transition-colors"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    <SubmitButton
                        className="bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF] font-medium text-sm rounded-full px-5 py-3 mt-1 w-full transition-colors"
                        pendingText="Signing in..."
                    >
                        Sign In
                    </SubmitButton>

                    {message && (
                        <p className="p-3 bg-[#FDF2F2] dark:bg-[#2A1717] text-[#B43B3B] dark:text-[#F28B82] border border-[#E6B8B8] dark:border-[#633232] text-center rounded-xl text-xs font-medium">
                            {message}
                        </p>
                    )}
                </form>

                <div className="text-center text-xs text-[var(--text-secondary)]">
                    Don&apos;t have an account?{' '}
                    <Link
                        href={`/signup${nextUrl !== '/dashboard' ? `?next=${encodeURIComponent(nextUrl)}` : ''}`}
                        className="text-[#B24B2B] dark:text-[#E07A5B] font-semibold hover:underline"
                    >
                        Sign up
                    </Link>
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)] text-center">
                    <Link
                        href="/quick-list"
                        className="inline-flex items-center justify-center gap-1.5 w-full px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-full transition-colors"
                    >
                        <Zap className="w-3.5 h-3.5 text-[#B24B2B] dark:text-[#E07A5B]" /> List a room without an account
                    </Link>
                </div>
            </div>
        </div>
    )
}
