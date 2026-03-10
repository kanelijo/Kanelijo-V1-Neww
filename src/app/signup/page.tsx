import Link from 'next/link'
import { headers } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { MapPin, Mail, Lock, User } from 'lucide-react'

export default function Signup({
    searchParams,
}: {
    searchParams: { message: string }
}) {
    const signUp = async (formData: FormData) => {
        'use server'

        const origin = headers().get('origin')
        const email = formData.get('email') as string
        const password = formData.get('password') as string
        const supabase = createClient()

        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: `${origin}/auth/callback`,
            },
        })

        if (error) {
            console.error('Signup error:', error.message)
            return redirect(`/signup?message=${encodeURIComponent(error.message)}`)
        }

        return redirect('/login?message=Check your email to continue sign in process')
    }

    return (
        <div className="flex-1 flex flex-col w-full px-8 sm:max-w-md justify-center gap-2 mx-auto pt-10">

            <div className="flex justify-center mb-8">
                <Link href="/" className="flex items-center gap-2">
                    <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                        <MapPin className="text-white w-7 h-7" />
                    </div>
                    <span className="text-3xl font-black tracking-tight text-gray-900">
                        Kanelijo
                    </span>
                </Link>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Create an account</h2>

                <form className="flex-1 flex flex-col w-full justify-center gap-4 text-gray-700" action={signUp}>

                    <div>
                        <label className="text-sm font-semibold text-gray-700 mb-1 block" htmlFor="email">
                            Email
                        </label>
                        <div className="relative">
                            <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-10 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-gray-900"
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
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-10 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-gray-900"
                                type="password"
                                name="password"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <button className="bg-gray-900 hover:bg-black text-white font-bold rounded-xl px-4 py-3 mt-4 transition-all shadow-md">
                        Sign Up
                    </button>

                    {searchParams?.message && (
                        <p className="mt-4 p-4 bg-blue-50 text-blue-600 text-center rounded-xl text-sm font-medium">
                            {searchParams.message}
                        </p>
                    )}

                    <div className="mt-6 text-center text-sm text-gray-500">
                        Already have an account?{' '}
                        <Link href="/login" className="text-blue-600 font-semibold hover:underline">
                            Sign in
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    )
}
