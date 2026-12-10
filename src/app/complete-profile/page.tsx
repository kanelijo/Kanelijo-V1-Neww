'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Phone, ArrowRight, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { KanelijoLogo } from '@/components/ui/KanelijoLogo'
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

    useEffect(() => {
        let mounted = true

        async function verifyExistingProfile() {
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) {
                    if (mounted) router.replace('/login')
                    return
                }

                const { data: profile } = await supabase
                    .from('profiles')
                    .select('phone')
                    .eq('id', user.id)
                    .maybeSingle()

                const existingPhone = profile?.phone || user.user_metadata?.phone
                if (existingPhone && String(existingPhone).replace(/\D/g, '').length >= 10) {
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

            window.location.replace(nextUrl)
        } catch (err: any) {
            setError(err.message || 'Failed to save mobile number')
            setIsLoading(false)
        }
    }

    if (isChecking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] px-4">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-[var(--border-subtle)] border-t-[#B24B2B] rounded-full animate-spin" />
                    <p className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Verifying account...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] px-4 py-12">
            <div className="fixed top-4 right-4 z-30">
                <ThemeToggle variant="compact" />
            </div>

            <div className="max-w-md w-full">
                <div className="flex justify-center mb-6">
                    <Link href="/" aria-label="Kanelijo home">
                        <KanelijoLogo size="md" />
                    </Link>
                </div>

                <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-6 sm:p-8">
                    <div className="text-center mb-6">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--tint-peach)] text-[#B24B2B] dark:text-[#E07A5B] text-[11px] font-semibold uppercase tracking-wider mb-3 border border-[#D99B84]/30">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>One quick detail</span>
                        </div>
                        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-1.5">
                            Add your mobile number
                        </h1>
                        <p className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed">
                            Used only for direct contact between students and room owners.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">
                                Mobile Number <span className="text-[#B43B3B] dark:text-[#F28B82]">*</span>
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
                                    className="block w-full pl-20 pr-4 py-3 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-semibold text-base tabular-nums focus:bg-[var(--bg-surface)] focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 transition-colors"
                                    placeholder="9876543210"
                                />
                            </div>
                            <p className="text-[11px] text-[var(--text-secondary)]">10-digit WhatsApp or calling number.</p>
                        </div>

                        {error && (
                            <div className="p-3 bg-[#FDF2F2] dark:bg-[#2A1717] border border-[#E6B8B8] dark:border-[#633232] rounded-xl text-[#B43B3B] dark:text-[#F28B82] text-xs font-medium text-center">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading || phone.length < 10}
                            className={`w-full flex items-center justify-center py-3 px-5 rounded-full font-medium text-sm transition-colors ${
                                isLoading || phone.length < 10
                                    ? 'bg-[var(--border-subtle)] text-[var(--text-secondary)] cursor-not-allowed'
                                    : 'bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF]'
                            }`}
                        >
                            {isLoading ? 'Saving...' : 'Continue'}
                            {!isLoading && <ArrowRight className="ml-2 w-4 h-4" />}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default function CompleteProfilePage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)]">
                <div className="w-8 h-8 border-2 border-[var(--border-subtle)] border-t-[#B24B2B] rounded-full animate-spin" />
            </div>
        }>
            <CompleteProfileForm />
        </Suspense>
    )
}
