'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { KeyRound, ShieldAlert, ArrowRight, Lock, Eye, EyeOff } from 'lucide-react'
import { verifyDevPasscodeAction } from './actions'

interface DevAuthGateProps {
    currentUserRole?: string | null
    userId?: string | null
    userEmail?: string | null
}

export default function DevAuthGate({ currentUserRole, userId, userEmail }: DevAuthGateProps) {
    const [passcode, setPasscode] = useState('')
    const [showPasscode, setShowPasscode] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)

        if (!passcode.trim()) {
            setError('Please enter developer passcode.')
            return
        }

        setIsLoading(true)

        try {
            const result = await verifyDevPasscodeAction(passcode.trim())
            if (result.error) {
                setError(result.error)
                setIsLoading(false)
                return
            }

            // Successfully authenticated as developer — reload page to access dashboard
            window.location.reload()
        } catch (err: any) {
            setError(err.message || 'Verification failed.')
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center px-4 py-12 font-sans selection:bg-[#E83A30] selection:text-white">
            <div className="max-w-md w-full space-y-6">
                
                {/* Branding */}
                <div className="text-center space-y-2">
                    <div className="relative w-16 h-16 mx-auto rounded-2xl overflow-hidden shadow-xs border border-stone-200">
                        <Image src="/main-logo.jpeg" alt="Kanelijo Logo" fill className="object-cover" />
                    </div>
                    <h1 className="text-2xl font-serif text-[#111111] font-normal tracking-tight">
                        Kanelijo <span className="text-[#E05A38]">Dev Control</span>
                    </h1>
                    <p className="text-xs text-stone-500 max-w-sm mx-auto">
                        Restricted developer dashboard to edit, manage, and delete all room listings across India.
                    </p>
                </div>

                {/* Gate Card */}
                <div className="bg-white rounded-3xl p-7 shadow-sm border border-stone-200/90 space-y-5 animate-in slide-in-from-bottom-4 duration-300">
                    
                    <div className="flex items-center gap-2 p-3 bg-orange-50 border border-orange-200/60 rounded-2xl text-[11px] text-[#D95338] font-bold">
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>Developer Authentication Required</span>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                                Developer Passcode
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                                    <KeyRound className="w-4 h-4" />
                                </div>
                                <input
                                    type={showPasscode ? 'text' : 'password'}
                                    required
                                    autoFocus
                                    value={passcode}
                                    onChange={(e) => setPasscode(e.target.value)}
                                    placeholder="Enter dev key..."
                                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E83A30]/20 focus:border-[#E83A30] font-mono text-sm transition-all text-stone-900"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasscode(!showPasscode)}
                                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-stone-400 hover:text-stone-700 text-xs"
                                >
                                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-semibold text-center animate-in fade-in">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex items-center justify-center py-3.5 px-5 rounded-full bg-[#111111] hover:bg-black text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm active:scale-[0.98] disabled:bg-stone-400"
                        >
                            {isLoading ? 'Verifying...' : 'Unlock Dev Dashboard'}
                            {!isLoading && <ArrowRight className="ml-2 w-4 h-4" />}
                        </button>
                    </form>

                    {/* Developer Info Box */}
                    <div className="pt-4 border-t border-stone-100 text-left space-y-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-stone-600">
                            <ShieldAlert className="w-3.5 h-3.5 text-stone-400" />
                            <span>Alternative: Login as Admin</span>
                        </div>
                        <p className="text-[11px] text-stone-500 leading-relaxed">
                            {userEmail ? (
                                <>
                                    Currently logged in as <strong className="text-stone-800">{userEmail}</strong> (role: <span className="uppercase font-mono">{currentUserRole || 'student'}</span>).
                                </>
                            ) : (
                                <>
                                    You can also <Link href="/login?next=/dev-dashboard" className="text-[#E83A30] font-bold hover:underline">log in with an Admin account</Link> for automatic access.
                                </>
                            )}
                        </p>
                        {userId && (
                            <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 font-mono text-[10px] text-stone-600 break-all">
                                UPDATE profiles SET role = &apos;admin&apos; WHERE id = &apos;{userId}&apos;;
                            </div>
                        )}
                    </div>

                </div>

                <div className="text-center">
                    <Link href="/" className="text-xs text-stone-500 hover:text-black font-semibold transition-colors">
                        ← Back to Kanelijo Home
                    </Link>
                </div>

            </div>
        </div>
    )
}
