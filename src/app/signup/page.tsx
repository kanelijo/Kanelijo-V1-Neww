'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
// Icons powered by Font Awesome Kit
import { signUpAction } from './actions'
import { useSearchParams } from 'next/navigation'
import BackButton from '@/components/ui/BackButton'
import GoogleAuthButton from '@/components/auth/GoogleAuthButton'
import SubmitButton from '@/components/ui/SubmitButton'

function SignupForm({ nextUrl }: { nextUrl: string }) {
    const searchParams = useSearchParams()
    const message = searchParams.get('message')

    const [role, setRole] = useState<'student' | 'owner'>('student')
    const [phone, setPhone] = useState('')
    const [confirmPhone, setConfirmPhone] = useState('')
    const [phoneError, setPhoneError] = useState('')

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        if (phone !== confirmPhone) {
            e.preventDefault()
            setPhoneError('Mobile numbers do not match')
            return
        }
        setPhoneError('')
    }

    return (
        <form className="flex-1 flex flex-col w-full justify-center gap-5 text-gray-700" action={signUpAction} onSubmit={handleSubmit}>
            <input type="hidden" name="next" value={nextUrl} />
            
            {/* Role Selection */}
            <div>
                <label className="text-sm font-bold text-gray-700 mb-2 block">
                    I am a...
                </label>
                <div className="grid grid-cols-2 gap-4">
                    <label className={`cursor-pointer flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all font-bold ${role === 'student' ? 'border-[#E83A30] bg-orange-50 text-[#E83A30]' : 'border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300'}`}>
                        <input type="radio" name="role" value="student" checked={role === 'student'} onChange={() => setRole('student')} className="hidden" />
                        <i className="fa-solid fa-user text-sm" /> Student / Seeker
                    </label>
                    <label className={`cursor-pointer flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all font-bold ${role === 'owner' ? 'border-[#E83A30] bg-orange-50 text-[#E83A30]' : 'border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300'}`}>
                        <input type="radio" name="role" value="owner" checked={role === 'owner'} onChange={() => setRole('owner')} className="hidden" />
                        <i className="fa-solid fa-location-dot text-sm" aria-hidden="true" /> Room Owner
                    </label>
                </div>
            </div>

            {/* Secret Room Claim Code (Only for Owners) */}
            {role === 'owner' && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <label className="text-sm font-semibold text-gray-700 mb-1 block" htmlFor="claim_code">
                        Secret Room Code (Optional)
                    </label>
                    <p className="text-xs text-gray-500 mb-2">If you listed your room via WhatsApp, enter the secret code here to claim it.</p>
                    <div className="relative">
                        <i className="fa-solid fa-location-dot text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-sm" aria-hidden="true" />
                        <input
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-10 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] focus:bg-white transition-all text-gray-900 font-medium tracking-widest uppercase placeholder-gray-400 placeholder:tracking-normal"
                            name="claim_code"
                            type="text"
                            placeholder="e.g. KAN-XYZ1"
                            maxLength={10}
                        />
                    </div>
                </div>
            )}

            {/* Full Name */}
            <div>
                <label className="text-sm font-semibold text-gray-700 mb-1 block" htmlFor="full_name">
                    Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                    <i className="fa-solid fa-user text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-sm" />
                    <input
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-10 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] focus:bg-white transition-all text-gray-900 font-medium"
                        name="full_name"
                        type="text"
                        placeholder="Enter your full name"
                        required
                    />
                </div>
            </div>

            {/* Email */}
            <div>
                <label className="text-sm font-semibold text-gray-700 mb-1 block" htmlFor="email">
                    Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                    <i className="fa-solid fa-envelope text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-sm" />
                    <input
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-10 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] focus:bg-white transition-all text-gray-900 font-medium"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        required
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Mobile Number */}
                <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block" htmlFor="phone">
                        Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <i className="fa-solid fa-phone text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-sm" />
                        <input
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-10 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] focus:bg-white transition-all text-gray-900 font-medium"
                            name="phone"
                            type="tel"
                            placeholder="Enter 10 digit number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                            required
                            maxLength={10}
                            pattern="[0-9]{10}"
                            title="Please enter exactly 10 digits"
                        />
                    </div>
                </div>

                {/* Confirm Mobile Number */}
                <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block" htmlFor="confirmPhone">
                        Confirm Mobile <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <i className="fa-solid fa-phone text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-sm" />
                        <input
                            className={`w-full bg-gray-50 border rounded-xl px-10 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] focus:bg-white transition-all text-gray-900 font-medium ${phoneError ? 'border-red-500' : 'border-gray-200'}`}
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
                <label className="text-sm font-semibold text-gray-700 mb-1 block" htmlFor="password">
                    Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                    <i className="fa-solid fa-lock text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-sm" />
                    <input
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-10 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] focus:bg-white transition-all text-gray-900 font-medium"
                        type="password"
                        name="password"
                        placeholder="••••••••"
                        required
                    />
                </div>
            </div>

            <SubmitButton 
                className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-90 text-white font-bold rounded-xl px-4 py-3.5 mt-2 shadow-lg w-full sm:w-auto"
                pendingText="Creating account"
            >
                Create Account
            </SubmitButton>

            {message && (
                <p className="mt-2 p-4 bg-orange-50 text-[#E83A30] text-center rounded-xl text-sm font-bold border border-orange-100">
                    {message}
                </p>
            )}

            <div className="mt-4 pb-2 text-center text-sm font-medium text-gray-500 border-b border-gray-100">
                Already have an account?{' '}
                <Link 
                    href={`/login${nextUrl !== '/dashboard' ? `?next=${encodeURIComponent(nextUrl)}` : ''}`} 
                    className="text-[#E83A30] font-bold hover:underline"
                >
                    Log in
                </Link>
            </div>
        </form>
    )
}

function SignupContent() {
    const searchParams = useSearchParams()
    const nextUrl = searchParams.get('next') || '/dashboard'
    const isReferralIntent = nextUrl.includes('referral')

    return (
        <div className="min-h-screen flex flex-col lg:flex-row">
            {/* LEFT: Illustration Panel */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-[#E83A30] to-[#F0994E] overflow-hidden">
                <Image
                    src="/signup-welcome.webp"
                    alt="Welcome to Kanelijo"
                    fill
                    className="object-cover object-center opacity-90 mix-blend-multiply"
                    sizes="50vw"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="relative z-10 flex flex-col justify-between p-12 text-white h-full">
                    <Link href="/" className="flex items-center gap-3">
                        <Image src="/favicon-round.png" alt="Kanelijo" width={40} height={40} className="w-10 h-10 object-contain drop-shadow" />
                        <span className="text-3xl font-black tracking-tight text-white drop-shadow">Kane<span className="text-[#E83A30]">lijo</span></span>
                    </Link>
                    <div className="space-y-4 max-w-md">
                        <div className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-bold tracking-wider uppercase">
                            {isReferralIntent ? '🤝 Kanelijo Ambassador' : 'Zero Brokerage Platform'}
                        </div>
                        <h1 className="text-4xl font-black leading-tight drop-shadow-md">
                            {isReferralIntent 
                                ? 'Turn Empty Rooms Into Real UPI Cash.'
                                : 'Find verified rooms in Sehore, directly from owners.'
                            }
                        </h1>
                        <p className="text-white/80 text-sm leading-relaxed">
                            {isReferralIntent
                                ? 'Join hundreds of students and locals earning cash payouts every week by listing and scouting rooms.'
                                : 'No middleman charges. Verified phone numbers. Clean and transparent listings for students and professionals.'
                            }
                        </p>
                    </div>
                </div>
            </div>

            {/* RIGHT: Form Panel */}
            <div className="flex-1 flex flex-col justify-center px-4 sm:px-8 lg:px-16 py-10 max-w-xl mx-auto w-full">
                <div className="mb-4">
                    <BackButton />
                </div>

                <div className="flex justify-center mb-4">
                    <Link href="/" className="flex items-center gap-2">
                        <Image src="/favicon-round.png" alt="Kanelijo" width={48} height={48} className="w-12 h-12 object-contain" />
                        <span className="text-3xl font-black tracking-tight text-gray-900">
                            Kane<span className="text-[#E83A30]">lijo</span>
                        </span>
                    </Link>
                </div>

                {/* Mobile illustration */}
                <div className="lg:hidden rounded-3xl overflow-hidden border border-gray-200/60 shadow-lg mb-5">
                    <div className="relative w-full h-44">
                        <Image
                            src="/signup-welcome.webp"
                            alt="Welcome to Kanelijo"
                            fill
                            className="object-cover object-center"
                            sizes="100vw"
                            priority
                        />
                        <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-black/60 to-transparent" />
                        <div className="absolute bottom-4 left-4 right-4">
                            <p className="text-white font-black text-lg">
                                {isReferralIntent ? 'Start Earning Cash Payouts' : 'Find your perfect home.'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 sm:p-8 rounded-xl border border-gray-200">
                    {isReferralIntent && (
                        <div className="mb-6 p-4 bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200/80 rounded-2xl flex items-start gap-3 shadow-sm">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#E83A30] to-[#F0994E] flex items-center justify-center text-white flex-shrink-0 shadow-sm">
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

                    <h2 className="text-2xl font-black text-gray-900 mb-6 text-center">Create your account</h2>

                    <div className="w-full flex flex-col gap-6 mb-6">
                        <GoogleAuthButton text="Sign up with Google" next={nextUrl} />

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-200"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-gray-500 font-bold">OR SIGN UP WITH EMAIL</span>
                            </div>
                        </div>
                    </div>

                    <SignupForm nextUrl={nextUrl} />

                    <div className="mt-6 pt-6 border-t border-gray-100 text-center">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Or quick list without account</p>
                        <Link href="/quick-list" className="inline-flex items-center justify-center w-full px-5 py-3 text-sm font-bold text-gray-900 border border-gray-300 hover:bg-gray-50 rounded-xl transition-all shadow-sm">
                            ⚡ Quick List (No Login)
                        </Link>
                    </div>
                </div>

                <p className="text-center font-medium text-gray-400 text-sm mt-8 flex items-center justify-center gap-1">
                    Made with <span className="text-[#E83A30]">❤️</span> by Kanelijo
                </p>
            </div>
        </div>
    )
}

export default function Signup() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center font-bold text-gray-500">Loading signup page...</div>
            </div>
        }>
            <SignupContent />
        </Suspense>
    )
}
