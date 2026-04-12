import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Lock, MapPin } from 'lucide-react'
import SubmitButton from '@/components/ui/SubmitButton'

export default async function ResetPassword({
    searchParams,
}: {
    searchParams: { message?: string, success?: string }
}) {
    const supabase = createClient()
    
    // Ensure the user actually has an active session from the reset link!
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        // If they organically navigated here without clicking the reset link directly, block them.
        redirect('/login?message=Your reset link has expired or is invalid. Please request a new one.')
    }

    const updatePassword = async (formData: FormData) => {
        'use server'

        const password = formData.get('password') as string
        const confirmPassword = formData.get('confirmPassword') as string
        const supabase = createClient()

        if (password !== confirmPassword) {
            return redirect('/reset-password?message=Passwords do not match.')
        }

        if (password.length < 6) {
            return redirect('/reset-password?message=Password must be at least 6 characters.')
        }

        const { error } = await supabase.auth.updateUser({
            password: password
        })

        if (error) {
            console.error('Update password error:', error.message)
            return redirect(`/reset-password?message=${encodeURIComponent(error.message)}`)
        }

        // Send them away to their dashboard perfectly logged in with their new password!
        return redirect('/dashboard?message=Password updated successfully!')
    }

    return (
        <div className="flex flex-col min-h-screen w-full items-center justify-center bg-gray-50 px-4 py-10 relative">
            <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-gray-200 shadow-xl shadow-gray-200/40 flex flex-col justify-center">
                
                <div className="flex justify-center mb-6">
                    <div className="flex items-center gap-2">
                        <div className="w-12 h-12 bg-gradient-to-br from-[#E83A30] to-[#F0994E] rounded-xl flex items-center justify-center shadow-lg shadow-[#E83A30]/20">
                            <MapPin className="text-white w-7 h-7" />
                        </div>
                    </div>
                </div>

                <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-2 text-center tracking-tight">Set New Password</h2>
                <p className="text-center text-gray-500 font-medium text-sm mb-8">
                    Please secure your account with a strong new password below.
                </p>

                <form className="flex flex-col w-full gap-5 text-gray-700" action={updatePassword}>
                    <div>
                        <label className="text-sm font-semibold text-gray-700 mb-1 block" htmlFor="password">
                            New Password
                        </label>
                        <div className="relative">
                            <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-10 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] focus:bg-white transition-all text-gray-900 font-medium"
                                name="password"
                                type="password"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-semibold text-gray-700 mb-1 block" htmlFor="confirmPassword">
                            Confirm Password
                        </label>
                        <div className="relative">
                            <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-10 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] focus:bg-white transition-all text-gray-900 font-medium"
                                name="confirmPassword"
                                type="password"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <SubmitButton 
                        className="bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-xl px-4 py-3 w-full transition-colors mt-2"
                        pendingText="Updating..."
                    >
                        Save New Password
                    </SubmitButton>

                    {searchParams?.message && (
                        <p className="p-4 bg-red-50 text-red-600 border border-red-100 text-center rounded-xl text-sm font-bold mt-2">
                            {searchParams.message}
                        </p>
                    )}
                </form>
            </div>
        </div>
    )
}
