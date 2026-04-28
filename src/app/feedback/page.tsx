'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { CheckCircle2, ArrowLeft, MessageSquarePlus } from 'lucide-react'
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
        <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0A0A0A] flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md">
                {/* Back */}
                <button onClick={() => window.history.back()} className="flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 mb-6 transition-colors">
                    <ArrowLeft className="w-4 h-4" /> Go Back
                </button>

                <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-[#363636] overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] px-6 py-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                                <MessageSquarePlus className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-black text-white">Share Feedback</h1>
                                <p className="text-white/70 text-sm font-medium">Your input helps us grow 🙏</p>
                            </div>
                        </div>
                    </div>

                    {/* Body */}
                    <div className="p-6">
                        {isSuccess ? (
                            <div className="text-center py-10">
                                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                                </div>
                                <p className="text-xl font-black text-gray-900 dark:text-white">Thanks a lot! 🎉</p>
                                <p className="text-sm text-gray-500 mt-2">We genuinely read every single one.</p>
                                <div className="flex gap-3 mt-6 justify-center">
                                    <button onClick={() => setIsSuccess(false)} className="px-5 py-2.5 bg-gray-100 dark:bg-[#262626] text-gray-700 dark:text-gray-300 font-bold text-sm rounded-xl hover:bg-gray-200 dark:hover:bg-[#303030] transition-colors">
                                        Send Another
                                    </button>
                                    <Link href="/" className="px-5 py-2.5 bg-gray-900 text-white font-bold text-sm rounded-xl hover:bg-black transition-colors">
                                        Go Home
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* Type Selector */}
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Type</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {types.map(t => (
                                            <button
                                                key={t.value}
                                                type="button"
                                                onClick={() => setType(t.value)}
                                                className={`flex flex-col items-center p-3 rounded-xl border-2 text-xs font-bold transition-all ${type === t.value ? 'border-[#E83A30] bg-orange-50 dark:bg-orange-900/20 text-[#E83A30]' : 'border-gray-100 dark:border-[#363636] text-gray-500 hover:border-gray-200'}`}
                                            >
                                                <span className="text-lg leading-none mb-1">{t.emoji}</span>
                                                <span className="text-center leading-tight">{t.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Message */}
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">
                                        Message <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={message}
                                        onChange={e => setMessage(e.target.value)}
                                        placeholder="Tell us what's on your mind..."
                                        className="w-full bg-gray-50 dark:bg-[#262626] border border-gray-200 dark:border-[#363636] text-gray-900 dark:text-white text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors resize-none"
                                    />
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">
                                        Your Email <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        placeholder="so we can follow up with you"
                                        className="w-full bg-gray-50 dark:bg-[#262626] border border-gray-200 dark:border-[#363636] text-gray-900 dark:text-white text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                                    />
                                </div>

                                {error && <p className="text-red-600 text-xs font-semibold">{error}</p>}

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white font-bold rounded-xl py-3.5 text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all disabled:opacity-70 shadow-lg shadow-[#E83A30]/20"
                                >
                                    {isSubmitting ? (
                                        <svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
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
