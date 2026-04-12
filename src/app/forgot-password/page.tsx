import Link from 'next/link'
import { headers } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Mail, MapPin } from 'lucide-react'
import BackButton from '@/components/ui/BackButton'
import SubmitButton from '@/components/ui/SubmitButton'

export default function ForgotPassword({
    searchParams,
}: {
    searchParams: { message?: string, success?: string }
}) {
    const sendResetEmail = async (formData: FormData) => {
        'use server'

        const email = formData.get('email') as string
        const supabase = createClient()
        const origin = headers().get('origin')

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${origin}/auth/callback?next=/reset-password`,
        })

        if (error) {
            console.error('Password reset error:', error.message)
            return redirect(`/forgot-password?message=${encodeURIComponent(error.message)}`)
        }

        return redirect('/forgot-password?success=Please check your email for the reset link.')
    }

    return (
        <div className="flex flex-col min-h-screen w-full items-center justify-center bg-gray-50 px-4 py-10 relative">
            <BackButton />
            
            <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-gray-200 shadow-xl shadow-gray-200/40 flex flex-col justify-center">
                
                <div className="flex justify-center mb-6">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-12 h-12 bg-gradient-to-br from-[#E83A30] to-[#F0994E] rounded-xl flex items-center justify-center shadow-lg shadow-[#E83A30]/20">
                            <MapPin className="text-white w-7 h-7" />
                        </div>
                    </Link>
                </div>

                <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-2 text-center tracking-tight">Forgot Password</h2>
                <p className="text-center text-gray-500 font-medium text-sm mb-8">
                    No problem. Enter your email below and we'll send you a link to securely reset your password.
                </p>

                {searchParams?.success ? (
                    <div className="bg-green-50 text-green-700 p-6 rounded-xl border border-green-200 text-center flex flex-col items-center">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                            <Mail className="w-6 h-6 text-green-600" />
                        </div>
                        <h3 className="font-bold text-lg mb-1">Check your Inbox</h3>
                        <p className="font-medium text-sm text-green-600/80 mb-4">{searchParams.success}</p>
                        <Link href="/login" className="bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg px-6 py-2 transition-colors">
                            Return to Login
                        </Link>
                    </div>
                ) : (
                    <form className="flex flex-col w-full gap-5 text-gray-700" action={sendResetEmail}>
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-1 block" htmlFor="email">
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-10 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] focus:bg-white transition-all text-gray-900 font-medium"
                                    name="email"
                                    placeholder="you@example.com"
                                    required
                                    type="email"
                                />
                            </div>
                        </div>

                        <SubmitButton 
                            className="bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-xl px-4 py-3 w-full transition-colors"
                            pendingText="Sending Link..."
                        >
                            Send Reset Link
                        </SubmitButton>

                        {searchParams?.message && (
                            <p className="p-4 bg-red-50 text-red-600 border border-red-100 text-center rounded-xl text-sm font-bold">
                                {searchParams.message}
                            </p>
                        )}
                    </form>
                )}

                {!searchParams?.success && (
                    <div className="mt-8 text-center text-sm text-gray-500 font-medium border-t border-gray-100 pt-6">
                        Remember your password?{' '}
                        <Link href="/login" className="text-[#E83A30] font-bold hover:underline">
                            Log in
                        </Link>
                    </div>
                )}
            </div>
        </div>
    )
}
