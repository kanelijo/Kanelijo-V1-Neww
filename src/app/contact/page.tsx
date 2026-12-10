'use client'

import { useState, useEffect } from 'react'
import { Mail, Phone, MapPin, Send, MessageCircle, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

export default function ContactPage() {
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [email, setEmail] = useState('')
    const [subject, setSubject] = useState('General Inquiry')
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search)
            const sub = params.get('subject')
            if (sub) setSubject(sub)
        }
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!firstName || !email || !message) {
            setError('Please fill in all required fields.')
            return
        }
        setError('')
        setIsSubmitting(true)

        try {
            const supabase = createClient()
            const { error: insertError } = await supabase.from('contact_messages').insert({
                first_name: firstName.trim(),
                last_name: lastName.trim() || null,
                email: email.trim(),
                subject,
                message: message.trim(),
            })

            if (insertError) throw insertError

            fetch('/api/email/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ firstName, lastName, email, subject, message }),
            }).catch(console.error)

            setIsSuccess(true)
        } catch (err: any) {
            setError(err.message || 'Something went wrong. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-20">
            {/* Header */}
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-10 pb-8">
                <div className="max-w-5xl mx-auto px-4 sm:px-6">
                    <p className="text-xs font-semibold tracking-wider uppercase text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                        Contact Support
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-2">
                        Get in touch
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-xl">
                        Questions about rooms, properties, personal financing, or listing your space? Reach us directly.
                    </p>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                    {/* Contact Info Sidebar */}
                    <aside className="lg:col-span-1 bg-[var(--bg-surface)] p-6 rounded-2xl border border-[var(--border-subtle)]">
                        <h2 className="text-base font-semibold text-[var(--text-primary)] mb-5 border-b border-[var(--border-subtle)] pb-3.5">
                            Contact details
                        </h2>

                        <div className="space-y-5">
                            <div className="flex items-start gap-3">
                                <div className="w-9 h-9 rounded-xl bg-[#FAF0E9] dark:bg-[#231B16] text-[#B24B2B] dark:text-[#E07A5B] flex items-center justify-center shrink-0">
                                    <Mail className="w-4 h-4" aria-hidden="true" />
                                </div>
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-0.5">
                                        Email
                                    </p>
                                    <a href="mailto:kannelijo@gmail.com" className="text-[var(--text-primary)] font-medium text-sm hover:text-[#B24B2B] transition-colors">
                                        kannelijo@gmail.com
                                    </a>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="w-9 h-9 rounded-xl bg-[#EEF3ED] dark:bg-[#192018] text-[#4B6B46] dark:text-[#81A97B] flex items-center justify-center shrink-0">
                                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                                </div>
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-0.5">
                                        WhatsApp
                                    </p>
                                    <a href="https://wa.me/919179960232" target="_blank" rel="noopener noreferrer" className="text-[var(--text-primary)] font-medium text-sm tabular-nums hover:text-[#4B6B46] transition-colors">
                                        +91 91799 60232
                                    </a>
                                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">Usually replies within hours</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="w-9 h-9 rounded-xl bg-[#FBF6EA] dark:bg-[#272115] text-[#9A6B16] dark:text-[#DEC07D] flex items-center justify-center shrink-0">
                                    <Phone className="w-4 h-4" aria-hidden="true" />
                                </div>
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-0.5">
                                        Phone
                                    </p>
                                    <a href="tel:+919179960232" className="text-[var(--text-primary)] font-medium text-sm tabular-nums hover:text-[#B24B2B] transition-colors">
                                        +91 91799 60232
                                    </a>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="w-9 h-9 rounded-xl bg-[#F4F1FA] dark:bg-[#211D2C] text-[#634FA2] dark:text-[#B4A6E3] flex items-center justify-center shrink-0">
                                    <MapPin className="w-4 h-4" aria-hidden="true" />
                                </div>
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-0.5">
                                        Office
                                    </p>
                                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed tabular-nums">
                                        Kanelijo<br />
                                        Sehore, Madhya Pradesh<br />
                                        466115, India
                                    </p>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Contact Form */}
                    <div className="lg:col-span-2 bg-[var(--bg-surface)] p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)]">
                        <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-1">
                            Send a message
                        </h2>
                        <p className="text-[var(--text-secondary)] text-sm mb-6">
                            We respond within 24 hours.
                        </p>

                        {isSuccess ? (
                            <div className="flex flex-col items-center justify-center py-10 text-center">
                                <div className="w-12 h-12 bg-[#EEF3ED] dark:bg-[#192018] text-[#4B6B46] dark:text-[#81A97B] rounded-xl flex items-center justify-center mb-4">
                                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                                </div>
                                <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-1.5">
                                    Message received
                                </h3>
                                <p className="text-[var(--text-secondary)] text-sm max-w-sm mb-6">
                                    Thanks for writing. We&apos;ll reply to <strong className="text-[var(--text-primary)]">{email}</strong> soon.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => { setIsSuccess(false); setFirstName(''); setLastName(''); setEmail(''); setSubject('General Inquiry'); setMessage('') }}
                                    className="px-5 py-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:border-[var(--text-primary)] text-[var(--text-primary)] text-xs font-semibold transition-colors"
                                >
                                    Send another message
                                </button>
                            </div>
                        ) : (
                            <form className="space-y-4" onSubmit={handleSubmit}>
                                {error && (
                                    <div className="p-3.5 bg-[#FAF0E9] dark:bg-[#231B16] border border-[#B24B2B]/30 rounded-xl text-[#B24B2B] dark:text-[#E07A5B] text-xs font-semibold">
                                        {error}
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                                            First Name <span className="text-[#B24B2B]">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={firstName}
                                            onChange={e => setFirstName(e.target.value)}
                                            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] transition-colors"
                                            placeholder="e.g. Rahul"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                                            Last Name
                                        </label>
                                        <input
                                            type="text"
                                            value={lastName}
                                            onChange={e => setLastName(e.target.value)}
                                            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] transition-colors"
                                            placeholder="e.g. Sharma"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                                        Email Address <span className="text-[#B24B2B]">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] transition-colors"
                                        placeholder="rahul@example.com"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                                        Subject
                                    </label>
                                    <select
                                        value={subject}
                                        onChange={e => setSubject(e.target.value)}
                                        className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] transition-colors"
                                    >
                                        <option>General Inquiry</option>
                                        <option>Real Estate &amp; Property Inquiry</option>
                                        <option>Personal Financing</option>
                                        <option>Stay &amp; Room Listing Help</option>
                                        <option>#kanelijocommunity &amp; Student Hub</option>
                                        <option>Report a Property or User</option>
                                        <option>Join the Team</option>
                                        <option>Feature Request</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                                        Message <span className="text-[#B24B2B]">*</span>
                                    </label>
                                    <textarea
                                        rows={5}
                                        required
                                        value={message}
                                        onChange={e => setMessage(e.target.value)}
                                        className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] transition-colors resize-none"
                                        placeholder="How can we help you?"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white font-semibold text-sm transition-colors disabled:opacity-50"
                                >
                                    {isSubmitting ? (
                                        <span>Sending message...</span>
                                    ) : (
                                        <>
                                            <Send className="w-4 h-4" aria-hidden="true" />
                                            <span>Send message</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        )}
                    </div>

                </div>
            </div>
        </div>
    )
}
