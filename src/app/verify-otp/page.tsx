'use client'

import { useState, useRef, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { ArrowRight, MailCheck } from 'lucide-react'
import BackButton from '@/components/ui/BackButton'
import { KanelijoLogo } from '@/components/ui/KanelijoLogo'
import Link from 'next/link'
import { triggerWelcomeEmailAction } from './actions'

function OTPForm() {
    const searchParams = useSearchParams()
    const emailToVerify = searchParams.get('email')
    const nextUrl = searchParams.get('next') || '/dashboard'

    const [otp, setOtp] = useState(['', '', '', '', '', ''])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const inputRefs = useRef<(HTMLInputElement | null)[]>([])

    const router = useRouter()
    const supabase = createClient()

    useEffect(() => {
        if (inputRefs.current[0]) {
            inputRefs.current[0].focus()
        }
    }, [])

    const handleChange = (index: number, value: string) => {
        if (value && !/^\d+$/.test(value)) return

        const newOtp = [...otp]
        newOtp[index] = value
        setOtp(newOtp)

        if (value && index < 5 && inputRefs.current[index + 1]) {
            inputRefs.current[index + 1]?.focus()
        }
    }

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus()
        }
    }

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault()
        const pastedData = e.clipboardData.getData('text').slice(0, 6).replace(/\D/g, '')

        if (pastedData) {
            const newOtp = [...otp]
            for (let i = 0; i < pastedData.length; i++) {
                newOtp[i] = pastedData[i]
            }
            setOtp(newOtp)

            const nextFocusIndex = Math.min(pastedData.length, 5)
            inputRefs.current[nextFocusIndex]?.focus()
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const token = otp.join('')

        if (token.length !== 6) {
            setError('Please enter all 6 digits.')
            return
        }

        if (!emailToVerify) {
            setError('Missing email address. Please sign up again.')
            return
        }

        setError(null)
        setIsLoading(true)

        try {
            const { error: verifyError } = await supabase.auth.verifyOtp({
                email: emailToVerify,
                token,
                type: 'signup'
            })

            if (verifyError) throw verifyError

            triggerWelcomeEmailAction(emailToVerify).catch(console.error)

            const claimCode = searchParams.get('claim_code')
            if (claimCode) {
                fetch('/api/claim-room', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ claim_code: claimCode })
                }).catch(err => console.error('Failed to claim room:', err))
            }

            router.push(nextUrl)

        } catch (err: any) {
            setError(err.message || 'Invalid code. Please try again.')
            setOtp(['', '', '', '', '', ''])
            inputRefs.current[0]?.focus()
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
                <div className="p-3 bg-[#FDF2F2] dark:bg-[#2A1717] border border-[#E6B8B8] dark:border-[#633232] rounded-xl text-[#B43B3B] dark:text-[#F28B82] text-xs font-medium text-center">
                    {error}
                </div>
            )}

            <div className="flex justify-center gap-2 max-w-sm mx-auto">
                {otp.map((digit, index) => (
                    <input
                        key={index}
                        ref={(el) => { inputRefs.current[index] = el }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        onPaste={handlePaste}
                        className="w-11 h-12 sm:w-12 sm:h-13 text-center text-xl font-semibold tabular-nums text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors outline-none"
                    />
                ))}
            </div>

            <button
                type="submit"
                disabled={isLoading || otp.join('').length < 6}
                className={`w-full flex items-center justify-center py-3 px-5 rounded-full font-medium text-sm transition-colors ${
                    isLoading || otp.join('').length < 6
                        ? 'bg-[var(--border-subtle)] text-[var(--text-secondary)] cursor-not-allowed'
                        : 'bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF]'
                }`}
            >
                {isLoading ? 'Verifying...' : 'Verify Code'}
                {!isLoading && <ArrowRight className="ml-2 w-4 h-4" />}
            </button>
        </form>
    )
}

function VerifyOtpComponent() {
    return (
        <div className="min-h-screen flex flex-col justify-center py-10 px-4 bg-[var(--bg-canvas)]">
            <div className="max-w-md w-full mx-auto">
                <div className="flex items-center justify-between mb-6">
                    <BackButton className="static" />
                    <Link href="/" aria-label="Kanelijo home">
                        <KanelijoLogo size="md" />
                    </Link>
                    <div className="w-10" />
                </div>

                <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-6 sm:p-8">
                    <div className="mx-auto w-11 h-11 bg-[var(--tint-peach)] border border-[#D99B84]/30 rounded-xl flex items-center justify-center mb-4">
                        <MailCheck className="w-5 h-5 text-[#B24B2B] dark:text-[#E07A5B]" />
                    </div>

                    <h1 className="text-center text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-1.5">
                        Check your email
                    </h1>
                    <p className="text-center text-xs sm:text-sm text-[var(--text-secondary)] mb-6 leading-relaxed">
                        Enter the 6-digit code we sent to your email to verify your account.
                    </p>

                    <Suspense fallback={<div className="text-center text-xs text-[var(--text-secondary)]">Loading...</div>}>
                        <OTPForm />
                    </Suspense>

                    <p className="text-center text-xs text-[var(--text-secondary)] mt-6">
                        Didn&apos;t receive the code? Check spam or{' '}
                        <Link href="/signup" className="text-[#B24B2B] dark:text-[#E07A5B] font-semibold hover:underline">
                            try signing up again
                        </Link>.
                    </p>
                </div>
            </div>
        </div>
    )
}

export default function VerifyOtpPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center">
                <div className="text-center text-xs font-medium text-[var(--text-secondary)]">Loading...</div>
            </div>
        }>
            <VerifyOtpComponent />
        </Suspense>
    )
}
