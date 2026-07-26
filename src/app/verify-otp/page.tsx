'use client'

import { useState, useRef, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { ArrowRight, MailCheck } from 'lucide-react'
import BackButton from '@/components/ui/BackButton'
import Link from 'next/link'
import Image from 'next/image'
import { triggerWelcomeEmailAction } from './actions'

function OTPForm() {
    const searchParams = useSearchParams()
    const emailToVerify = searchParams.get('email')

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
            const { data, error: verifyError } = await supabase.auth.verifyOtp({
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

            // OTP valid! Redirect to dashboard (or rooms if student)
            router.push('/dashboard')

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
                <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm font-medium text-center">
                    {error}
                </div>
            )}

            <div className="flex justify-center gap-1 sm:gap-2 max-w-sm sm:max-w-md mx-auto">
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
                        className="w-10 h-12 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-black text-gray-900 bg-gray-50 border border-gray-200 rounded-lg sm:rounded-xl focus:border-[#E83A30] focus:ring-2 focus:ring-[#E83A30]/20 focus:bg-white transition-all outline-none"
                    />
                ))}
            </div>

            <button
                type="submit"
                disabled={isLoading || otp.join('').length < 6}
                className={`w-full flex items-center justify-center py-4 px-4 rounded-xl text-white font-bold text-base transition-all ${
                    isLoading || otp.join('').length < 6
                        ? 'bg-gray-300 cursor-not-allowed'
                        : 'bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-90 shadow-lg shadow-[#E83A30]/25 active:scale-[0.98]'
                }`}
            >
                {isLoading ? 'Verifying...' : 'Verify Code'}
                {!isLoading && <ArrowRight className="ml-2 w-5 h-5" />}
            </button>
        </form>
    )
}

function VerifyOtpComponent() {
    return (
        <div className="min-h-screen flex flex-col justify-center py-12 px-2 sm:px-6 lg:px-8 bg-gray-50 relative">
            <BackButton />
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="flex justify-center mb-6">
                    <Link href="/">
                        <div className="relative w-16 h-16 rounded-2xl overflow-hidden shadow-sm">
                            <Image src="/logo.webp" alt="Kanelijo Logo" fill className="object-contain" />
                        </div>
                    </Link>
                </div>

                <div className="bg-white py-10 px-4 sm:px-10 shadow-xl shadow-gray-200/50 rounded-3xl border border-gray-100 animate-in slide-in-from-bottom-6 duration-500">
                    <div className="mx-auto w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center mb-6">
                        <MailCheck className="w-6 h-6 text-[#E83A30]" />
                    </div>
                    
                    <h2 className="text-center text-2xl font-black text-gray-900 mb-2">Check your email</h2>
                    <p className="text-center text-sm text-gray-500 font-medium mb-8">
                        We sent a 6-digit confirmation code to your email. Enter it below to verify your account.
                    </p>

                    <Suspense fallback={<div className="text-center text-gray-400">Loading code verifier...</div>}>
                        <OTPForm />
                    </Suspense>

                    <p className="text-center text-sm text-gray-400 mt-8 font-medium">
                        Didn't receive the code? Check your spam folder or <Link href="/signup" className="text-[#E83A30] font-bold hover:underline">try signing up again</Link>.
                    </p>
                </div>
            </div>
        </div>
    )
}

export default function VerifyOtpPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center font-bold text-gray-500">Loading verification page...</div>
            </div>
        }>
            <VerifyOtpComponent />
        </Suspense>
    )
}
