'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { CheckCircle2, ArrowLeft, MessageSquarePlus, Loader2 } from 'lucide-react'
import Link from 'next/link'

const types = [
    { value: 'bug', emoji: '🐛', label: 'Bug Report' },
    { value: 'feature', emoji: '✨', label: 'Feature Request' },
    { value: 'general', emoji: '💬', label: 'General Feedback' },
]

export default function FeedbackPage() {
    const [type, setType] = useState('general')
    const [message, setMessage] = useState('')
    const [email, setEmail] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!message.trim()) { setError('Please write your feedback!'); return }
        if (!email.trim()) { setError('Please enter your email address.'); return }
        setError('')
        setIsSubmitting(true)
        try {
            const supabase = createClient()
            const { error: dbError } = await supabase.from('feedback').insert({
                type,
                message: message.trim(),
                email: email.trim(),
            })
            if (dbError) throw dbError
            setIsSuccess(true)
            setMessage('')
            setEmail('')
            setType('general')
        } catch (err: any) {
            setError(err.message || 'Something went wrong.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center px-4 py-12 relative overflow-hidden">
            {/* Warm Mango ambient radial aura */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 h-[340px] w-[700px] -translate-x-1/2 rounded-full opacity-25 blur-[110px] dark:opacity-20"
                style={{
                    background:
                        'radial-gradient(circle, rgba(255,159,10,0.4) 0%, rgba(255,107,74,0.24) 50%, transparent 100%)',
                }}
            />

            <div className="relative z-10 w-full max-w-md">
                {/* Back */}
                <button
                    onClick={() => window.history.back()}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] mb-5 transition-colors"
                >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Go Back</span>
                </button>

                <div className="bg-[var(--bg-surface)] rounded-[24px] shadow-[var(--shadow-glass)] border border-[var(--border-subtle)] overflow-hidden">
                    {/* Obsidian Header */}
                    <div className="bg-[#0B0B0F] text-white px-6 py-6 relative overflow-hidden border-b border-white/10">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full opacity-40 blur-[60px]"
                            style={{
                                background: 'radial-gradient(circle, rgba(255,159,10,0.55) 0%, rgba(255,55,95,0.3) 65%, transparent 100%)',
                            }}
                        />
                        <div className="relative z-10 flex items-center gap-3.5">
                            <div className="w-10 h-10 bg-[#FF9F0A]/15 border border-[#FF9F0A]/30 rounded-xl flex items-center justify-center text-[#FF9F0A]">
                                <MessageSquarePlus className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <div>
                                <h1 className="text-lg font-semibold tracking-[-0.02em] text-white">Share Feedback</h1>
                                <p className="text-[#A1A1A6] text-xs font-medium">Your input helps us improve Kanelijo</p>
                            </div>
                        </div>
                    </div>

                    {/* Body */}
                    <div className="p-6">
                        {isSuccess ? (
                            <div className="text-center py-8">
                                <div className="w-14 h-14 bg-[#30D158]/10 border border-[#30D158]/25 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle2 className="w-7 h-7 text-[#30D158]" aria-hidden="true" />
                                </div>
                                <p className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">Thanks a lot!</p>
                                <p className="text-sm text-[var(--text-secondary)] mt-1.5">We genuinely read every single submission.</p>
                                <div className="flex gap-3 mt-6 justify-center">
                                    <button
                                        onClick={() => setIsSuccess(false)}
                                        className="px-5 py-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-medium text-xs hover:border-[#FF9F0A]/50 transition-colors"
                                    >
                                        Send Another
                                    </button>
                                    <Link
                                        href="/"
                                        className="px-5 py-2.5 rounded-full bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] font-medium text-xs hover:opacity-90 transition-opacity"
                                    >
                                        Go Home
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* Type Selector */}
                                <div>
                                    <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2 block">
                                        Type
                                    </label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {types.map(t => (
                                            <button
                                                key={t.value}
                                                type="button"
                                                onClick={() => setType(t.value)}
                                                className={`flex flex-col items-center p-3 rounded-xl border text-xs font-semibold transition-all ${
                                                    type === t.value
                                                        ? 'border-[#FF9F0A] bg-[#FF9F0A]/10 text-[#FF9F0A]'
                                                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                                                }`}
                                            >
                                                <span className="text-lg leading-none mb-1">{t.emoji}</span>
                                                <span className="text-center leading-tight">{t.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Message */}
                                <div>
                                    <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2 block">
                                        Message <span className="text-[#FF375F]">*</span>
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={message}
                                        onChange={e => setMessage(e.target.value)}
                                        placeholder="Tell us what's on your mind..."
                                        className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-lg px-4 py-3 focus:outline-none focus:border-[#FF9F0A] transition-colors resize-none"
                                    />
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2 block">
                                        Your Email <span className="text-[#FF375F]">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        placeholder="so we can follow up with you"
                                        className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-lg px-4 py-3 focus:outline-none focus:border-[#FF9F0A] transition-colors"
                                    />
                                </div>

                                {error && (
                                    <p className="text-[#FF375F] text-xs font-semibold bg-[#FF375F]/10 border border-[#FF375F]/25 rounded-lg px-3 py-2">
                                        {error}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full rounded-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white font-semibold py-3 text-sm flex items-center justify-center gap-2 hover:brightness-105 transition-all disabled:opacity-60 shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] active:scale-[0.98]"
                                >
                                    {isSubmitting ? (
                                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                                    ) : 'Send Feedback'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
