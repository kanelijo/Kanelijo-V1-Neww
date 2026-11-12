'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { signUpAction } from './actions'
import GoogleAuthButton from '@/components/auth/GoogleAuthButton'
import SubmitButton from '@/components/ui/SubmitButton'

export default function SignupForm() {
    const searchParams = useSearchParams()
    const message = searchParams.get('message')
    const nextUrl = searchParams.get('next') || '/dashboard'
    const isReferralIntent = nextUrl.includes('referral')

    const [role, setRole] = useState<'student' | 'owner'>('student')
    const [phone, setPhone] = useState('')
    const [confirmPhone, setConfirmPhone] = useState('')
    const [phoneError, setPhoneError] = useState('')
    const [showPassword, setShowPassword] = useState(false)

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        if (phone !== confirmPhone) {
            e.preventDefault()
            setPhoneError('Mobile numbers do not match')
            return
        }
        setPhoneError('')
    }

    return (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/80 shadow-sm">
            {isReferralIntent && (
                <div className="mb-5 p-3.5 bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200/80 rounded-2xl flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#E83A30] to-[#F0994E] flex items-center justify-center text-white flex-shrink-0">
                        <i className="fa-solid fa-gift text-sm" />
                    </div>
                    <div className="text-xs">
                        <p className="font-extrabold text-orange-950 uppercase tracking-wider text-[11px]">Kanelijo Ambassador Program</p>
                        <p className="text-orange-900/80 mt-0.5 font-medium leading-relaxed">
                            Create your account to unlock your dashboard and activate your Ambassador earnings!
                        </p>
                    </div>
                </div>
            )}

            <div className="text-center mb-5">
                <h2 className="text-2xl font-serif text-[#111111] tracking-tight">Create your account</h2>
                <p className="text-xs text-stone-500 mt-1">Free forever for students &amp; property owners</p>
            </div>

            <div className="w-full flex flex-col gap-4 mb-5">
                <GoogleAuthButton text="Sign up with Google" next={nextUrl} />

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-stone-200" />
                    </div>
                    <div className="relative flex justify-center text-[11px]">
                        <span className="px-3 bg-white text-stone-400 font-bold uppercase tracking-wider">Or sign up with email</span>
                    </div>
                </div>
            </div>

            <form className="flex flex-col w-full gap-4 text-stone-700" action={signUpAction} onSubmit={handleSubmit}>
                <input type="hidden" name="next" value={nextUrl} />

                {/* Role Selection */}
                <div>
                    <label className="text-xs font-bold text-stone-700 mb-1.5 block uppercase tracking-wide">
                        I am a...
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        <label className={`cursor-pointer flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 transition-all text-xs font-bold ${role === 'student' ? 'border-[#E83A30] bg-orange-50/70 text-[#E83A30]' : 'border-stone-200 bg-stone-50 text-stone-500 hover:border-stone-300'}`}>
                            <input type="radio" name="role" value="student" checked={role === 'student'} onChange={() => setRole('student')} className="hidden" />
                            <i className="fa-solid fa-user text-xs" /> Student / Seeker
                        </label>
                        <label className={`cursor-pointer flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 transition-all text-xs font-bold ${role === 'owner' ? 'border-[#E83A30] bg-orange-50/70 text-[#E83A30]' : 'border-stone-200 bg-stone-50 text-stone-500 hover:border-stone-300'}`}>
                            <input type="radio" name="role" value="owner" checked={role === 'owner'} onChange={() => setRole('owner')} className="hidden" />
                            <i className="fa-solid fa-location-dot text-xs" aria-hidden="true" /> Room Owner
                        </label>
                    </div>
                </div>

                {/* Secret Room Claim Code (Only for Owners) */}
                {role === 'owner' && (
                    <div>
                        <label className="text-xs font-bold text-stone-700 mb-1 block uppercase tracking-wide" htmlFor="claim_code">
                            Secret Room Code (Optional)
                        </label>
                        <p className="text-[11px] text-stone-500 mb-1.5">If you listed via WhatsApp, enter your code to claim it.</p>
                        <div className="relative">
                            <i className="fa-solid fa-key text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-xs" aria-hidden="true" />
                            <input
                                id="claim_code"
                                className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E83A30]/30 focus:border-[#E83A30] focus:bg-white transition-all text-stone-900 font-medium tracking-widest uppercase placeholder:tracking-normal"
                                name="claim_code"
                                type="text"
                                placeholder="e.g. KAN-XYZ1"
                                maxLength={10}
                            />
                        </div>
                    </div>
                )}

                {/* Full Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                        <label className="text-xs font-bold text-stone-700 mb-1 block uppercase tracking-wide" htmlFor="full_name">
                            Full Name <span className="text-[#E83A30]">*</span>
                        </label>
                        <div className="relative">
                            <i className="fa-solid fa-user text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-xs" />
                            <input
                                id="full_name"
                                className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E83A30]/30 focus:border-[#E83A30] focus:bg-white transition-all text-stone-900 font-medium"
                                name="full_name"
                                type="text"
                                placeholder="Your full name"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-stone-700 mb-1 block uppercase tracking-wide" htmlFor="email">
                            Email <span className="text-[#E83A30]">*</span>
                        </label>
                        <div className="relative">
                            <i className="fa-solid fa-envelope text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-xs" />
                            <input
                                id="email"
                                className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E83A30]/30 focus:border-[#E83A30] focus:bg-white transition-all text-stone-900 font-medium"
                                name="email"
                                type="email"
                                placeholder="you@example.com"
                                required
                            />
                        </div>
                    </div>
                </div>

                {/* Mobile Numbers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                        <label className="text-xs font-bold text-stone-700 mb-1 block uppercase tracking-wide" htmlFor="phone">
                            Mobile <span className="text-[#E83A30]">*</span>
                        </label>
                        <div className="relative">
                            <i className="fa-solid fa-phone text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-xs" />
                            <input
                                id="phone"
                                className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E83A30]/30 focus:border-[#E83A30] focus:bg-white transition-all text-stone-900 font-medium"
                                name="phone"
                                type="tel"
                                placeholder="10-digit number"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                required
                                maxLength={10}
                                pattern="[0-9]{10}"
                                title="Please enter exactly 10 digits"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-stone-700 mb-1 block uppercase tracking-wide" htmlFor="confirmPhone">
                            Confirm Mobile <span className="text-[#E83A30]">*</span>
                        </label>
                        <div className="relative">
                            <i className="fa-solid fa-phone text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-xs" />
                            <input
                                id="confirmPhone"
                                className={`w-full bg-stone-50 border rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E83A30]/30 focus:border-[#E83A30] focus:bg-white transition-all text-stone-900 font-medium ${phoneError ? 'border-red-500' : 'border-stone-200'}`}
                                type="tel"
                                placeholder="Re-enter number"
                                value={confirmPhone}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, '').slice(0, 10)
                                    setConfirmPhone(val)
                                    if (val === phone) setPhoneError('')
                                }}
                                required
                                maxLength={10}
                                pattern="[0-9]{10}"
                            />
                        </div>
                        {phoneError && <p className="text-red-500 text-xs font-bold mt-1">{phoneError}</p>}
                    </div>
                </div>

                {/* Password */}
                <div>
                    <label className="text-xs font-bold text-stone-700 mb-1 block uppercase tracking-wide" htmlFor="password">
                        Password <span className="text-[#E83A30]">*</span>
                    </label>
                    <div className="relative">
                        <i className="fa-solid fa-lock text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-xs" />
                        <input
                            id="password"
                            className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E83A30]/30 focus:border-[#E83A30] focus:bg-white transition-all text-stone-900 font-medium"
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
                    pendingText="Creating account..."
                >
                    Create Account
                </SubmitButton>

                {message && (
                    <p className="p-3 bg-orange-50 text-[#E83A30] text-center rounded-xl text-xs font-bold border border-orange-100">
                        {message}
                    </p>
                )}

                <div className="text-center text-xs font-medium text-stone-500">
                    Already have an account?{' '}
                    <Link
                        href={`/login${nextUrl !== '/dashboard' ? `?next=${encodeURIComponent(nextUrl)}` : ''}`}
                        className="text-[#E83A30] font-bold hover:underline"
                    >
                        Log in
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
            </form>
        </div>
    )
}
