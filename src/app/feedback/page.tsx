'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { CheckCircle2, ArrowLeft, MessageSquarePlus, Loader2, Bug, Sparkles, MessageCircle } from 'lucide-react'
import Link from 'next/link'

const TYPES = [
    { value: 'bug', Icon: Bug, label: 'Bug Report' },
    { value: 'feature', Icon: Sparkles, label: 'Feature Idea' },
    { value: 'general', Icon: MessageCircle, label: 'General' },
] as const

export default function FeedbackPage() {
    const [type, setType] = useState('general')
    const [message, setMessage] = useState('')
    const [email, setEmail] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!message.trim()) { setError('Please write your feedback.'); return }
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
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md">
                <button
                    type="button"
                    onClick={() => window.history.back()}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] mb-5 transition-colors"
                >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Back</span>
                </button>

                <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] overflow-hidden">
                    <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center gap-3.5">
                        <div className="w-10 h-10 bg-[#FAF0E9] dark:bg-[#231B16] rounded-xl flex items-center justify-center text-[#B24B2B] dark:text-[#E07A5B] shrink-0">
                            <MessageSquarePlus className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div>
                            <h1 className="text-lg font-semibold text-[var(--text-primary)]">Share feedback</h1>
                            <p className="text-[var(--text-secondary)] text-xs">Help us improve Kanelijo</p>
                        </div>
                    </div>

                    <div className="p-6">
                        {isSuccess ? (
                            <div className="text-center py-6">
                                <div className="w-12 h-12 bg-[#EEF3ED] dark:bg-[#192018] rounded-xl flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle2 className="w-6 h-6 text-[#4B6B46] dark:text-[#81A97B]" aria-hidden="true" />
                                </div>
                                <p className="text-lg font-semibold text-[var(--text-primary)]">Thanks for sharing</p>
                                <p className="text-sm text-[var(--text-secondary)] mt-1">We read every submission carefully.</p>
                                <div className="flex gap-2.5 mt-6 justify-center">
                                    <button
                                        type="button"
                                        onClick={() => setIsSuccess(false)}
                                        className="px-4 py-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-medium text-xs hover:border-[var(--text-primary)] transition-colors"
                                    >
                                        Send another
                                    </button>
                                    <Link
                                        href="/"
                                        className="px-4 py-2 rounded-full bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] font-medium text-xs hover:opacity-90 transition-opacity"
                                    >
                                        Go home
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="text-xs font-medium text-[var(--text-secondary)] mb-2 block">
                                        Type
                                    </label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {TYPES.map((t) => {
                                            const Icon = t.Icon
                                            const selected = type === t.value
                                            return (
                                                <button
                                                    key={t.value}
                                                    type="button"
                                                    onClick={() => setType(t.value)}
                                                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-medium transition-colors ${
                                                        selected
                                                            ? 'border-[#B24B2B] bg-[#FAF0E9] dark:bg-[#231B16] text-[#B24B2B] dark:text-[#E07A5B]'
                                                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                                    }`}
                                                >
                                                    <Icon className="w-4 h-4" aria-hidden="true" />
                                                    <span className="text-center leading-tight">{t.label}</span>
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">
                                        Message <span className="text-[#B24B2B]">*</span>
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={message}
                                        onChange={e => setMessage(e.target.value)}
                                        placeholder="Tell us what's working or what needs fixing..."
                                        className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#B24B2B] transition-colors resize-none"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">
                                        Your Email <span className="text-[#B24B2B]">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#B24B2B] transition-colors"
                                    />
                                </div>

                                {error && (
                                    <p className="text-[#B24B2B] dark:text-[#E07A5B] text-xs font-medium bg-[#FAF0E9] dark:bg-[#231B16] border border-[#B24B2B]/25 rounded-xl px-3.5 py-2.5">
                                        {error}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full rounded-full bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white font-semibold py-2.5 text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                                >
                                    {isSubmitting ? (
                                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                                    ) : 'Send feedback'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
