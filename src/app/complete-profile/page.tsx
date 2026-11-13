'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Phone, ArrowRight, ShieldCheck, KeyRound } from 'lucide-react'
import Image from 'next/image'
import { saveMobileNumberAction } from './actions'

function CompleteProfileForm() {
    const searchParams = useSearchParams()
    const nextUrl = searchParams.get('next') || '/dashboard'
    const router = useRouter()
    const supabase = createClient()

    const [phone, setPhone] = useState('')
    const [claimCode, setClaimCode] = useState('')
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
            const result = await saveMobileNumberAction(cleaned, claimCode)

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
            <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] px-4 font-sans">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-3 border-stone-300 border-t-[#E83A30] rounded-full animate-spin" />
                    <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Verifying account...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] px-4 py-12 font-sans selection:bg-[#E83A30] selection:text-white">
            <div className="max-w-md w-full">
                {/* Branding */}
                <div className="flex justify-center mb-6">
                    <div className="relative w-14 h-14 rounded-2xl overflow-hidden shadow-xs border border-stone-200">
                        <Image 
                            src="/main-logo.jpeg" 
                            alt="Kanelijo Logo" 
                            fill 
                            className="object-cover"
                        />
                    </div>
                </div>

                <div className="bg-white rounded-[32px] p-7 sm:p-9 shadow-sm border border-stone-200/90 animate-in slide-in-from-bottom-4 duration-300">
                    <div className="text-center mb-6">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-[#D95338] text-[11px] font-black uppercase tracking-wider mb-2.5 border border-orange-200/60">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>One quick detail</span>
                        </div>
                        <h1 className="text-2xl font-serif text-[#111111] font-normal tracking-tight mb-2">
                            Add your mobile number
                        </h1>
                        <p className="text-stone-500 text-xs sm:text-sm leading-relaxed max-w-sm mx-auto">
                            Strictly for direct inquiries between room owners and students. Zero spam, zero brokerage.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Mobile Number Box */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                                Mobile Number <span className="text-[#E83A30]">*</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Phone className="h-4 w-4 text-stone-400" />
                                </div>
                                <span className="absolute inset-y-0 left-9 flex items-center text-stone-500 font-bold text-sm pl-1">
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
                                    className="block w-full pl-20 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 font-semibold text-base focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E83A30]/20 focus:border-[#E83A30] transition-all"
                                    placeholder="9876543210"
                                />
                            </div>
                            <p className="text-[11px] text-stone-400 font-medium">Enter your 10-digit WhatsApp/calling number.</p>
                        </div>

                        {/* Optional WhatsApp Room Claim Code */}
                        <div className="space-y-1.5 pt-1 border-t border-stone-100">
                            <label className="text-xs font-bold text-stone-600 uppercase tracking-wider flex items-center gap-1.5">
                                <KeyRound className="w-3.5 h-3.5 text-stone-400" />
                                <span>WhatsApp Room Code</span>
                                <span className="text-stone-400 text-[10px] font-normal normal-case">(Optional)</span>
                            </label>
                            <input
                                type="text"
                                value={claimCode}
                                onChange={(e) => setClaimCode(e.target.value.toUpperCase())}
                                className="block w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-mono text-xs uppercase tracking-wider placeholder:normal-case placeholder:font-sans focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E83A30]/20 focus:border-[#E83A30] transition-all"
                                placeholder="e.g. KAN-XYZ1 (if you listed via WhatsApp bot)"
                                maxLength={10}
                            />
                        </div>

                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-semibold text-center animate-in fade-in">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading || phone.length < 10}
                            className={`w-full flex items-center justify-center py-3.5 px-5 rounded-full text-white font-bold text-sm uppercase tracking-wider transition-all shadow-sm ${
                                isLoading || phone.length < 10
                                    ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                                    : 'bg-[#111111] hover:bg-black active:scale-[0.98]'
                            }`}
                        >
                            {isLoading ? 'Saving mobile number...' : 'Continue to Kanelijo'}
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
            <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6]">
                <div className="w-8 h-8 border-3 border-stone-300 border-t-[#E83A30] rounded-full animate-spin" />
            </div>
        }>
            <CompleteProfileForm />
        </Suspense>
    )
}
