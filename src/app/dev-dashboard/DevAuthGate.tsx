'use client'

import { useState } from 'react'
import Link from 'next/link'
import { KeyRound, ShieldAlert, ArrowRight, Lock, Eye, EyeOff } from 'lucide-react'
import { verifyDevPasscodeAction } from './actions'
import { KanelijoLogo } from '@/components/ui/KanelijoLogo'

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
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center px-4 py-12 font-sans">
            <div className="max-w-md w-full space-y-6">
                
                {/* Branding */}
                <div className="text-center space-y-2.5">
                    <div className="flex justify-center">
                        <KanelijoLogo size="lg" showWordmark={false} />
                    </div>
                    <h1 className="text-2xl font-semibold text-[var(--text-primary)] tracking-[-0.03em]">
                        Kanelijo <span className="mango-text-gradient">Dev Control</span>
                    </h1>
                    <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
                        Restricted developer dashboard to edit, manage, and delete all room listings across India.
                    </p>
                </div>

                {/* Gate Card */}
                <div className="bg-[var(--bg-surface)] rounded-2xl p-6 sm:p-7 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] space-y-5 animate-in slide-in-from-bottom-4 duration-300">
                    
                    <div className="flex items-center gap-2 p-3 bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 rounded-xl text-[11px] text-[#FF9F0A] font-semibold">
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>Developer Authentication Required</span>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">
                                Developer Passcode
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-secondary)]">
                                    <KeyRound className="w-4 h-4" />
                                </div>
                                <input
                                    type={showPasscode ? 'text' : 'password'}
                                    required
                                    autoFocus
                                    value={passcode}
                                    onChange={(e) => setPasscode(e.target.value)}
                                    placeholder="Enter dev key..."
                                    className="w-full h-9 pl-9 pr-10 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-mono text-sm transition-all text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasscode(!showPasscode)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs"
                                >
                                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 bg-[#FF375F]/12 border border-[#FF375F]/25 rounded-xl text-[#FF375F] text-xs font-semibold text-center animate-in fade-in">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-10 flex items-center justify-center px-5 rounded-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-semibold text-xs transition-all shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] active:scale-[0.98] disabled:opacity-50"
                        >
                            {isLoading ? 'Verifying...' : 'Unlock Dev Dashboard'}
                            {!isLoading && <ArrowRight className="ml-2 w-4 h-4" />}
                        </button>
                    </form>

                    {/* Developer Info Box */}
                    <div className="pt-4 border-t border-[var(--border-subtle)] text-left space-y-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-primary)]">
                            <ShieldAlert className="w-3.5 h-3.5 text-[#FF9F0A]" />
                            <span>Alternative: Login as Admin</span>
                        </div>
                        <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                            {userEmail ? (
                                <>
                                    Currently logged in as <strong className="text-[var(--text-primary)]">{userEmail}</strong> (role: <span className="uppercase font-mono">{currentUserRole || 'student'}</span>).
                                </>
                            ) : (
                                <>
                                    You can also <Link href="/login?next=/dev-dashboard" className="text-[#FF9F0A] font-semibold hover:underline">log in with an Admin account</Link> for automatic access.
                                </>
                            )}
                        </p>
                        {userId && (
                            <div className="bg-[var(--bg-canvas)] p-2.5 rounded-lg border border-[var(--border-subtle)] font-mono text-[10px] text-[var(--text-secondary)] break-all">
                                UPDATE profiles SET role = &apos;admin&apos; WHERE id = &apos;{userId}&apos;;
                            </div>
                        )}
                    </div>

                </div>

                <div className="text-center">
                    <Link href="/" className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold transition-colors">
                        ← Back to Kanelijo Home
                    </Link>
                </div>

            </div>
        </div>
    )
}
