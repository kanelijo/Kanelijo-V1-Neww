'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Phone, ArrowRight, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { KanelijoLogo } from '@/components/ui/KanelijoLogo'
import { GlassCard } from '@/components/ui/GlassCard'
import ThemeToggle from '@/components/layout/ThemeToggle'
import { saveMobileNumberAction } from './actions'

function CompleteProfileForm() {
    const searchParams = useSearchParams()
    const nextUrl = searchParams.get('next') || '/dashboard'
    const router = useRouter()
    const supabase = createClient()

    const [phone, setPhone] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isChecking, setIsChecking] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Check if phone is already completed on another device / previous login
    useEffect(() => {
        let mounted = true

        async function verifyExistingProfile() {
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) {
                    if (mounted) router.replace('/login')
                    return
                }

                // Check profile in database
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('phone')
                    .eq('id', user.id)
                    .maybeSingle()

                const existingPhone = profile?.phone || user.user_metadata?.phone
                if (existingPhone && String(existingPhone).replace(/\D/g, '').length >= 10) {
                    // Already completed! Redirect immediately to destination
                    if (mounted) router.replace(nextUrl)
                    return
                }
            } catch (err) {
                console.error('[CompleteProfile] Verify error:', err)
            } finally {
                if (mounted) setIsChecking(false)
            }
        }

        verifyExistingProfile()
        return () => { mounted = false }
    }, [nextUrl, router, supabase])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)

        const cleaned = phone.replace(/\D/g, '').slice(0, 10)
        if (cleaned.length !== 10) {
            setError('Please enter a valid 10-digit mobile number')
            return
        }

        setIsLoading(true)

        try {
            const result = await saveMobileNumberAction(cleaned)

            if (result.error) {
                setError(result.error)
                setIsLoading(false)
                return
            }

            // Successfully saved on server. Redirect now!
            window.location.replace(nextUrl)
        } catch (err: any) {
            setError(err.message || 'Failed to save mobile number')
            setIsLoading(false)
        }
    }

    if (isChecking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] px-4 font-sans">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-[var(--border-subtle)] border-t-[#FF9F0A] rounded-full animate-spin" />
                    <p className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Verifying account...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] px-4 py-12 font-sans relative overflow-hidden">
            {/* Subtle Mango ambient radial glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-[380px] w-[620px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,159,10,0.14),rgba(255,107,74,0.06)_50%,transparent_75%)] blur-2xl"
            />

            <div className="fixed top-4 right-4 z-30">
                <ThemeToggle variant="compact" />
            </div>

            <div className="max-w-md w-full relative z-10">
                {/* Branding */}
                <div className="flex justify-center mb-6">
                    <Link href="/" aria-label="Kanelijo home">
                        <KanelijoLogo size="md" />
                    </Link>
                </div>

                <GlassCard variant="elevated" radius="lg" padding="md" className="sm:p-9 animate-in slide-in-from-bottom-4 duration-300">
                    <div className="text-center mb-6">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF9F0A]/12 text-[#FF9F0A] text-[11px] font-semibold uppercase tracking-wider mb-3 border border-[#FF9F0A]/25">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>One quick detail</span>
                        </div>
                        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">
                            Add your mobile number
                        </h1>
                        <p className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed max-w-sm mx-auto">
                            Strictly for direct inquiries between room owners and students. Zero spam, zero brokerage.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Mobile Number Box */}
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">
                                Mobile Number <span className="text-[#FF375F]">*</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Phone className="h-4 w-4 text-[var(--text-secondary)]" />
                                </div>
                                <span className="absolute inset-y-0 left-9 flex items-center text-[var(--text-secondary)] font-semibold text-sm pl-1 tabular-nums">
                                    +91
                                </span>
                                <input
                                    type="tel"
                                    required
                                    autoFocus
                                    maxLength={10}
                                    pattern="[0-9]{10}"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                    className="block w-full pl-20 pr-4 py-3 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-semibold text-base tabular-nums focus:bg-[var(--bg-surface)] focus:outline-none focus:border-[#FF9F0A] transition-all"
                                    placeholder="9876543210"
                                />
                            </div>
                            <p className="text-[11px] text-[var(--text-secondary)] font-medium">Enter your 10-digit WhatsApp/calling number.</p>
                        </div>

                        {error && (
                            <div className="p-3 bg-[#FF375F]/10 border border-[#FF375F]/25 rounded-xl text-[#FF375F] text-xs font-medium text-center animate-in fade-in">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading || phone.length < 10}
                            className={`w-full flex items-center justify-center py-3.5 px-5 rounded-full font-medium tracking-[-0.01em] text-sm transition-all ${
                                isLoading || phone.length < 10
                                    ? 'bg-[var(--border-subtle)] text-[var(--text-secondary)] cursor-not-allowed'
                                    : 'bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white hover:brightness-105 shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] active:scale-[0.98]'
                            }`}
                        >
                            {isLoading ? 'Saving mobile number...' : 'Continue to Kanelijo'}
                            {!isLoading && <ArrowRight className="ml-2 w-4 h-4" />}
                        </button>
                    </form>
                </GlassCard>
            </div>
        </div>
    )
}

export default function CompleteProfilePage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)]">
                <div className="w-8 h-8 border-2 border-[var(--border-subtle)] border-t-[#FF9F0A] rounded-full animate-spin" />
            </div>
        }>
            <CompleteProfileForm />
        </Suspense>
    )
}
