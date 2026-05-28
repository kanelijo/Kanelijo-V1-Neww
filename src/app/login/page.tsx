import Link from 'next/link'
import { headers } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { MapPin, Mail, Lock } from 'lucide-react'
import BackButton from '@/components/ui/BackButton'
import GoogleAuthButton from '@/components/auth/GoogleAuthButton'
import SubmitButton from '@/components/ui/SubmitButton'

export default function Login({
    searchParams,
}: {
    searchParams: { message: string }
}) {
    const signIn = async (formData: FormData) => {
        'use server'

        const email = formData.get('email') as string
        const password = formData.get('password') as string
        const supabase = createClient()

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (error) {
            console.error('Login error:', error.message)
            return redirect(`/login?message=${encodeURIComponent(error.message)}`)
        }

        return redirect('/dashboard')
    }

    return (
        <div className="flex-1 flex flex-col w-full justify-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 relative">
            <BackButton />
            <div className="grid lg:grid-cols-2 gap-10 items-center">
                {/* Left side content (branding, matches signup) */}
                <div className="hidden lg:flex flex-col gap-6 pr-10">
                    <Link href="/" className="flex items-center gap-2 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-[#E83A30] to-[#F0994E] rounded-xl flex items-center justify-center shadow-lg shadow-[#E83A30]/20">
                            <MapPin className="text-white w-7 h-7" />
                        </div>
                        <span className="text-4xl font-black tracking-tight text-gray-900">
                            Kanelijo
                        </span>
                    </Link>
                    <h1 className="text-4xl font-black text-gray-900 leading-tight">
                        Welcome back to your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E83A30] to-[#F0994E]">premium</span> rooms.
                    </h1>
                    <p className="text-lg text-gray-600 font-medium">
                        Log in to manage your listings, view saved properties, or check your inquiries securely.
                    </p>
                </div>

                {/* Right side form */}
                <div className="w-full max-w-md mx-auto lg:ml-auto">
                    {/* Mobile Logo wrapper (only shows on mobile) */}
                    <div className="flex justify-center mb-8 lg:hidden">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="w-12 h-12 bg-gradient-to-br from-[#E83A30] to-[#F0994E] rounded-xl flex items-center justify-center shadow-lg shadow-[#E83A30]/20">
                                <MapPin className="text-white w-7 h-7" />
                            </div>
                            <span className="text-3xl font-black tracking-tight text-gray-900">
                                Kanelijo
                            </span>
                        </Link>
                    </div>

                    <div className="bg-white p-8 rounded-xl border border-gray-200 flex flex-col justify-center min-h-[500px]">
                        <h2 className="text-2xl font-black text-gray-900 mb-8 text-center tracking-tight">Log In</h2>

                        <div className="w-full flex flex-col gap-6">
                            <GoogleAuthButton />

                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-200"></div>
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-2 bg-white text-gray-500 font-bold">OR CONTINUE WITH EMAIL</span>
                                </div>
                            </div>

                            <form className="flex-1 flex flex-col w-full justify-center gap-4 text-gray-700" action={signIn}>
                                <div>
                                    <label className="text-sm font-semibold text-gray-700 mb-1 block" htmlFor="email">
                                    Email
                                </label>
                                <div className="relative">
                                    <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                    <input
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-10 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] focus:bg-white transition-all text-gray-900 font-medium"
                                        name="email"
                                        placeholder="you@example.com"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-semibold text-gray-700 mb-1 block" htmlFor="password">
                                    Password
                                </label>
                                <div className="relative">
                                    <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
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
                                className="bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-lg px-4 py-3 mt-4 w-full transition-colors"
                                pendingText="Signing in"
                            >
                                Sign In
                            </SubmitButton>

                            {searchParams?.message && (
                                <p className="mt-4 p-4 bg-red-50 text-red-600 border border-red-100 text-center rounded-xl text-sm font-bold">
                                    {searchParams.message}
                                </p>
                            )}

                            </form>

                            <div className="mt-2 text-center text-sm text-gray-500 font-medium">
                                Don't have an account?{' '}
                                <Link href="/signup" className="text-[#E83A30] font-bold hover:underline">
                                    Sign up
                                </Link>
                            </div>

                            <div className="mt-6 pt-6 border-t border-gray-100 text-center">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Or quick list without account</p>
                                <Link href="/quick-list" className="inline-flex items-center justify-center w-full px-5 py-3 text-sm font-bold text-gray-900 border border-gray-300 hover:bg-gray-50 rounded-xl transition-all shadow-sm">
                                    ⚡ Quick List (No Login)
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

