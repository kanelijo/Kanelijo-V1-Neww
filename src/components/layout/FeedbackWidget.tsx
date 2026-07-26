'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import { MessageSquarePlus, X, CheckCircle2 } from 'lucide-react'

const types = [
    { value: 'bug', emoji: '🐛', label: 'Bug Report' },
    { value: 'feature', emoji: '✨', label: 'Feature Request' },
    { value: 'general', emoji: '💬', label: 'General Feedback' },
]

export default function FeedbackWidget() {
    const [isOpen, setIsOpen] = useState(false)
    const [type, setType] = useState('general')
    const [message, setMessage] = useState('')
    const [email, setEmail] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)
    const [error, setError] = useState('')
    const [isNearFooter, setIsNearFooter] = useState(false)
    const footerRef = useRef<Element | null>(null)

    // Hide near footer using IntersectionObserver
    useEffect(() => {
        const footer = document.querySelector('footer')
        if (!footer) return
        footerRef.current = footer

        const observer = new IntersectionObserver(
            ([entry]) => setIsNearFooter(entry.isIntersecting),
            { threshold: 0.1 }
        )
        observer.observe(footer)
        return () => observer.disconnect()
    }, [])

    const handleClose = () => {
        if (isSubmitting) return
        setIsOpen(false)
    }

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
            setTimeout(() => { setIsOpen(false); setIsSuccess(false) }, 2500)
        } catch (err: any) {
            setError(err.message || 'Something went wrong.')
        } finally {
            setIsSubmitting(false)
        }
    }

    // Don't render near footer
    if (isNearFooter) return null

    return (
        <div className="fixed bottom-[76px] md:bottom-6 right-4 sm:right-6 z-[500] flex flex-col items-end gap-3 feedback-widget-container transition-all duration-300">
            {/* Popup Panel */}
            {isOpen && (
                <div className="bg-white rounded-2xl shadow-2xl shadow-gray-900/20 border border-gray-100 w-[calc(100vw-2rem)] sm:w-80 overflow-hidden animate-in slide-in-from-bottom-4 fade-in duration-200">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] px-5 py-4 flex items-center justify-between">
                        <div>
                            <p className="text-white font-bold text-base">Share Feedback</p>
                            <p className="text-white/70 text-xs font-medium">Your input helps us grow 🙏</p>
                        </div>
                        <button
                            onClick={handleClose}
                            className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="p-5">
                        {isSuccess ? (
                            <div className="text-center py-6">
                                <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <CheckCircle2 className="w-7 h-7 text-green-600" />
                                </div>
                                <p className="font-bold text-gray-900">Thanks a lot! 🎉</p>
                                <p className="text-sm text-gray-500 mt-1">We genuinely read every single one.</p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {/* Type Selector */}
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Type</label>
                                    <div className="grid grid-cols-3 gap-1.5">
                                        {types.map(t => (
                                            <button
                                                key={t.value}
                                                type="button"
                                                onClick={() => setType(t.value)}
                                                className={`flex flex-col items-center p-2 rounded-xl border-2 text-xs font-bold transition-all ${type === t.value ? 'border-[#E83A30] bg-orange-50 text-[#E83A30]' : 'border-gray-100 text-gray-500 hover:border-gray-200'}`}
                                            >
                                                <span className="text-base leading-none mb-0.5">{t.emoji}</span>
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
                                        rows={3}
                                        value={message}
                                        onChange={e => setMessage(e.target.value)}
                                        placeholder="Tell us what's on your mind..."
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors resize-none"
                                    />
                                </div>

                                {/* Email - now required */}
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
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                                    />
                                </div>

                                {error && <p className="text-red-600 text-xs font-semibold">{error}</p>}

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white font-bold rounded-xl py-2.5 text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all disabled:opacity-70"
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
            )}

            {/* Floating Trigger Button */}
            <button
                onClick={isOpen ? handleClose : () => { setIsOpen(true); setIsSuccess(false); setError('') }}
                aria-label="Give feedback"
                className={`group flex items-center gap-2 px-4 py-3 rounded-2xl shadow-lg font-bold text-sm transition-all active:scale-95 ${isOpen ? 'bg-gray-700 text-white pr-5' : 'bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white hover:shadow-xl hover:shadow-[#E83A30]/30 hover:scale-105'}`}
            >
                {isOpen ? (
                    <><X className="w-4 h-4" /> Close</>
                ) : (
                    <><MessageSquarePlus className="w-5 h-5 group-hover:rotate-12 transition-transform" /> Feedback</>
                )}
            </button>
        </div>
    )
}
