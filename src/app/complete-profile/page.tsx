'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Phone, UserCircle2, ArrowRight } from 'lucide-react'
import Image from 'next/image'

export default function CompleteProfilePage() {
    const [phone, setPhone] = useState('')
    const [role, setRole] = useState<'student' | 'owner'>('student')
    const [claimCode, setClaimCode] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()
    const supabase = createClient()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        setIsLoading(true)

        // Validate phone before anything async
        if (phone.length < 10) {
            setError("Please enter a valid phone number")
            setIsLoading(false)
            return
        }

        const destination = role === 'owner' ? '/dashboard?tab=properties' : '/rooms'

        // Master timeout: if ANYTHING hangs for 10s, force navigate anyway
        const masterTimeout = setTimeout(() => {
            console.warn('[CompleteProfile] Master timeout hit — forcing navigation')
            window.location.replace(destination)
        }, 10000)

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                clearTimeout(masterTimeout)
                router.push('/login')
                return
            }

            // Try upsert with its own timeout (5s max)
            const upsertPromise = supabase
                .from('profiles')
                .upsert({ 
                    id: user.id,
                    phone: phone, 
                    role: role,
                    email: user.email,
                    full_name: user.user_metadata?.full_name || 'User'
                })

            const timeoutPromise = new Promise<{ error: any }>((resolve) =>
                setTimeout(() => resolve({ error: { message: 'Database timeout — navigating anyway' } }), 5000)
            )

            const { error: updateError } = await Promise.race([upsertPromise, timeoutPromise])

            if (updateError) {
                console.warn('[CompleteProfile] Upsert issue:', updateError.message || updateError)
                // Don't throw — try to navigate anyway, the trigger may have created the row
            }

            // Fire-and-forget: sync auth metadata
            supabase.auth.updateUser({ data: { role } }).catch(() => {})

            // Fire-and-forget: claim room if needed
            if (role === 'owner' && claimCode.trim()) {
                fetch('/api/claim-room', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ claim_code: claimCode }),
                }).catch(() => {})
            }

            // Navigate NOW
            clearTimeout(masterTimeout)
            window.location.replace(destination)

        } catch (err: any) {
            clearTimeout(masterTimeout)
            console.error('[CompleteProfile] Error:', err)
            // Even on error, navigate after showing message briefly
            setError(err.message || 'Failed to update profile')
            setIsLoading(false)
            // Auto-navigate after 3s even on error
            setTimeout(() => {
                window.location.replace(destination)
            }, 3000)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 font-sans">
            <div className="max-w-md w-full">
                {/* Branding */}
                <div className="flex justify-center mb-8">
                    <div className="relative w-16 h-16 rounded-2xl overflow-hidden shadow-sm">
                        <Image 
                            src="/logo.webp" 
                            alt="Kanelijo Logo" 
                            fill 
                            className="object-contain"
                        />
                    </div>
                </div>

                <div className="bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/50 border border-gray-100 animate-in slide-in-from-bottom-8 duration-500">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-black text-gray-900 mb-2">Complete Your Profile</h2>
                        <p className="text-gray-500 font-medium text-sm">
                            You logged in via Google! Just two more details needed so owners and students can connect with you.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        
                        {/* Phone Number Box */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700 block">Phone Number</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Phone className="h-5 w-5 text-gray-400" />
                                </div>
                                <span className="absolute inset-y-0 left-10 flex items-center text-gray-500 font-medium pl-1">
                                    +91 |
                                </span>
                                <input
                                    type="tel"
                                    required
                                    maxLength={10}
                                    pattern="[0-9]{10}"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                    className="block w-full pl-[5.5rem] pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 font-medium focus:ring-2 focus:ring-[#E83A30]/20 focus:border-[#E83A30] transition-colors"
                                    placeholder="9876543210"
                                />
                            </div>
                            <p className="text-xs text-gray-400 font-medium mt-1">We need this strictly for room inquiries.</p>
                        </div>

                        {/* Role Selection */}
                        <div className="space-y-3">
                            <label className="text-sm font-bold text-gray-700 block">I am a...</label>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    onClick={() => setRole('student')}
                                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                                        role === 'student' 
                                            ? 'border-[#E83A30] bg-orange-50 text-[#E83A30]' 
                                            : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                                    }`}
                                >
                                    <UserCircle2 className={`w-8 h-8 mb-2 ${role === 'student' ? 'text-[#E83A30]' : 'text-gray-400'}`} />
                                    <span className="font-bold text-sm">Student</span>
                                </button>
                                
                                <button
                                    type="button"
                                    onClick={() => setRole('owner')}
                                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                                        role === 'owner' 
                                            ? 'border-gray-900 bg-gray-50 text-gray-900' 
                                            : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                                    }`}
                                >
                                    <UserCircle2 className={`w-8 h-8 mb-2 ${role === 'owner' ? 'text-gray-900' : 'text-gray-400'}`} />
                                    <span className="font-bold text-sm">Owner</span>
                                </button>
                            </div>
                        </div>

                        {/* Secret Code (Conditional) */}
                        {role === 'owner' && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                                <label className="text-sm font-bold text-[#E83A30] block flex items-center gap-1">
                                    Got a WhatsApp Secret Code? <span className="font-normal text-xs text-gray-500">(Optional)</span>
                                </label>
                                <input
                                    type="text"
                                    value={claimCode}
                                    onChange={(e) => setClaimCode(e.target.value.toUpperCase())}
                                    className="block w-full px-4 py-3 bg-red-50/50 border border-red-100 rounded-xl text-gray-900 font-bold tracking-wider placeholder:tracking-normal focus:ring-2 focus:ring-[#E83A30]/20 focus:border-[#E83A30] transition-colors"
                                    placeholder="Enter secret code to claim your room"
                                    maxLength={10}
                                />
                                <p className="text-xs text-gray-500 font-medium leading-relaxed">
                                    If you listed your room via our WhatsApp bot, paste your secret code here to automatically link it to your new account.
                                </p>
                            </div>
                        )}

                        {error && (
                            <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm font-medium text-center">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading || phone.length < 10}
                            className={`w-full flex items-center justify-center py-4 px-4 rounded-xl text-white font-bold text-base transition-all ${
                                isLoading || phone.length < 10
                                    ? 'bg-gray-300 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-90 shadow-lg shadow-[#E83A30]/25 active:scale-[0.98]'
                            }`}
                        >
                            {isLoading ? 'Saving...' : 'Finish Setup'}
                            {!isLoading && <ArrowRight className="ml-2 w-5 h-5" />}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}
