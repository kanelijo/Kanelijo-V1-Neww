'use client'

import { useState, useRef, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { ArrowRight, MailCheck } from 'lucide-react'
import BackButton from '@/components/ui/BackButton'
import { KanelijoLogo } from '@/components/ui/KanelijoLogo'
import { GlassCard } from '@/components/ui/GlassCard'
import Link from 'next/link'
import { triggerWelcomeEmailAction } from './actions'

function OTPForm() {
    const searchParams = useSearchParams()
    const emailToVerify = searchParams.get('email')
    const nextUrl = searchParams.get('next') || '/dashboard'

    // Updated to 6 digits
    const [otp, setOtp] = useState(['', '', '', '', '', ''])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const inputRefs = useRef<(HTMLInputElement | null)[]>([])
    
    const router = useRouter()
    const supabase = createClient()

    // Focus the first input on load
    useEffect(() => {
        if (inputRefs.current[0]) {
            inputRefs.current[0].focus()
        }
    }, [])

    const handleChange = (index: number, value: string) => {
        // Only allow numbers
        if (value && !/^\d+$/.test(value)) return

        const newOtp = [...otp]
        newOtp[index] = value
        setOtp(newOtp)

        // Move to next input automatically if there's a value (max index is 5)
        if (value && index < 5 && inputRefs.current[index + 1]) {
            inputRefs.current[index + 1]?.focus()
        }
    }

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        // Handle Backspace manually to move focus back
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus()
        }
    }

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault()
        // Updated to grab 6 digits
        const pastedData = e.clipboardData.getData('text').slice(0, 6).replace(/\D/g, '')
        
        if (pastedData) {
            const newOtp = [...otp]
            for (let i = 0; i < pastedData.length; i++) {
                newOtp[i] = pastedData[i]
            }
            setOtp(newOtp)
            
            // Focus last input or next empty input (max index is 5)
            const nextFocusIndex = Math.min(pastedData.length, 5)
            inputRefs.current[nextFocusIndex]?.focus()
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const token = otp.join('')
        
        if (token.length !== 6) {
            setError("Please enter all 6 digits.")
            return
        }

        if (!emailToVerify) {
            setError("Missing email address. Please sign up again.")
            return
        }

        setError(null)
        setIsLoading(true)

        try {
            const { error: verifyError } = await supabase.auth.verifyOtp({
                email: emailToVerify,
                token,
                type: 'signup' // Must match the action type in Supabase
            })

            if (verifyError) throw verifyError

            // Fire the welcome email payload asynchronously without blocking the UI
            triggerWelcomeEmailAction(emailToVerify).catch(console.error)

            // If a claim_code is present in URL, attempt to claim the room silently
            const claimCode = searchParams.get('claim_code')
            if (claimCode) {
                fetch('/api/claim-room', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ claim_code: claimCode })
                }).catch(err => console.error('Failed to claim room:', err))
            }

            // OTP valid! Redirect to target or dashboard
            router.push(nextUrl)

        } catch (err: any) {
            setError(err.message || "Invalid code. Please try again.")
            setOtp(['', '', '', '', '', ''])
            inputRefs.current[0]?.focus()
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
                <div className="p-3.5 bg-[#FF375F]/10 border border-[#FF375F]/25 rounded-xl text-[#FF375F] text-xs font-medium text-center">
                    {error}
                </div>
            )}

            <div className="flex justify-center gap-1.5 sm:gap-2.5 max-w-sm sm:max-w-md mx-auto">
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
                        className="w-10 h-12 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-semibold tabular-nums text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg sm:rounded-xl focus:border-[#FF9F0A] focus:ring-2 focus:ring-[#FF9F0A]/20 focus:bg-[var(--bg-surface)] transition-all outline-none"
                    />
                ))}
            </div>

            <button
                type="submit"
                disabled={isLoading || otp.join('').length < 6}
                className={`w-full flex items-center justify-center py-3.5 px-5 rounded-full font-medium tracking-[-0.01em] text-sm transition-all ${
                    isLoading || otp.join('').length < 6
                        ? 'bg-[var(--border-subtle)] text-[var(--text-secondary)] cursor-not-allowed'
                        : 'bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white hover:brightness-105 shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] active:scale-[0.98]'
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
        <div className="min-h-screen flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 bg-[var(--bg-canvas)] relative overflow-hidden">
            {/* Subtle Mango ambient radial glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-[380px] w-[620px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,159,10,0.14),rgba(255,107,74,0.06)_50%,transparent_75%)] blur-2xl"
            />

            <BackButton />
            <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="flex justify-center mb-6">
                    <Link href="/" aria-label="Kanelijo home">
                        <KanelijoLogo size="md" />
                    </Link>
                </div>

                <GlassCard variant="elevated" radius="lg" padding="md" className="sm:p-9 animate-in slide-in-from-bottom-6 duration-500">
                    <div className="mx-auto w-12 h-12 bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 rounded-2xl flex items-center justify-center mb-5">
                        <MailCheck className="w-6 h-6 text-[#FF9F0A]" />
                    </div>
                    
                    <h1 className="text-center text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">Check your email</h1>
                    <p className="text-center text-sm text-[var(--text-secondary)] mb-8 leading-relaxed">
                        We sent a 6-digit confirmation code to your email. Enter it below to verify your account.
                    </p>

                    <Suspense fallback={<div className="text-center text-sm text-[var(--text-secondary)]">Loading code verifier...</div>}>
                        <OTPForm />
                    </Suspense>

                    <p className="text-center text-xs text-[var(--text-secondary)] mt-8 font-medium">
                        Didn&apos;t receive the code? Check your spam folder or{' '}
                        <Link href="/signup" className="text-[#FF9F0A] font-semibold hover:underline">
                            try signing up again
                        </Link>.
                    </p>
                </GlassCard>
            </div>
        </div>
    )
}

export default function VerifyOtpPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center">
                <div className="text-center text-sm font-medium text-[var(--text-secondary)]">Loading verification page...</div>
            </div>
        }>
            <VerifyOtpComponent />
        </Suspense>
    )
}
