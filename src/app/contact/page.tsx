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

            // Send notification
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
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-24 selection:bg-[#FF6B4A] selection:text-white relative overflow-hidden">
            {/* Warm Mango ambient radial aura */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 h-[340px] w-[760px] -translate-x-1/2 rounded-full opacity-25 blur-[110px] dark:opacity-20"
                style={{
                    background:
                        'radial-gradient(circle, rgba(255,159,10,0.4) 0%, rgba(255,107,74,0.24) 50%, transparent 100%)',
                }}
            />

            {/* Header */}
            <div className="relative z-10 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 backdrop-blur-xl pt-10 pb-10">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <p className="text-xs font-semibold tracking-wider uppercase text-[#FF9F0A] mb-2.5">
                        We Are Here To Help
                    </p>
                    <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] leading-[1.08] mb-3">
                        Get in <span className="mango-text-gradient">touch.</span>
                    </h1>
                    <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl font-normal">
                        Have questions about verified properties, listing your home, or need technical help? Our team is always here for you.
                    </p>
                </div>
            </div>

            <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 mt-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">

                    {/* Contact Info Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-[var(--bg-surface)] p-6 sm:p-8 rounded-[24px] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                            <h3 className="text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-6 border-b border-[var(--border-subtle)] pb-4">
                                Contact details
                            </h3>

                            <div className="space-y-6">
                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-[#FF9F0A]/10 border border-[#FF9F0A]/20 text-[#FF9F0A] flex items-center justify-center flex-shrink-0">
                                        <Mail className="w-4 h-4" aria-hidden="true" />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-0.5">
                                            Main &amp; Support Email
                                        </p>
                                        <a href="mailto:kannelijo@gmail.com" className="text-[var(--text-primary)] font-medium text-sm hover:text-[#FF9F0A] transition-colors">
                                            kannelijo@gmail.com
                                        </a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-[#30D158]/10 border border-[#30D158]/20 text-[#30D158] flex items-center justify-center flex-shrink-0">
                                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-0.5">
                                            WhatsApp
                                        </p>
                                        <a href="https://wa.me/919179960232" target="_blank" rel="noopener noreferrer" className="text-[var(--text-primary)] font-medium text-sm tabular-nums hover:text-[#30D158] transition-colors">
                                            +91 91799 60232
                                        </a>
                                        <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">Usually replies within hours</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-[#FF6B4A]/10 border border-[#FF6B4A]/20 text-[#FF6B4A] flex items-center justify-center flex-shrink-0">
                                        <Phone className="w-4 h-4" aria-hidden="true" />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-0.5">
                                            Phone
                                        </p>
                                        <a href="tel:+919179960232" className="text-[var(--text-primary)] font-medium text-sm tabular-nums hover:text-[#FF9F0A] transition-colors">
                                            +91 91799 60232
                                        </a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-[#AF52DE]/10 border border-[#AF52DE]/20 text-[#AF52DE] flex items-center justify-center flex-shrink-0">
                                        <MapPin className="w-4 h-4" aria-hidden="true" />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-0.5">
                                            Address
                                        </p>
                                        <p className="text-[var(--text-secondary)] text-sm leading-relaxed tabular-nums">
                                            Kanelijo<br />
                                            Sehore, Madhya Pradesh<br />
                                            466115, India
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-[var(--bg-surface)] p-6 sm:p-10 rounded-[24px] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-1.5">
                                Send us a message
                            </h2>
                            <p className="text-[var(--text-secondary)] text-sm mb-7">
                                Fill in the details below and an organizer will get in touch shortly.
                            </p>

                            {isSuccess ? (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <div className="w-14 h-14 bg-[#30D158]/10 border border-[#30D158]/25 text-[#30D158] rounded-2xl flex items-center justify-center mb-4">
                                        <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                                    </div>
                                    <h3 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">
                                        Message Received
                                    </h3>
                                    <p className="text-[var(--text-secondary)] text-sm max-w-sm mb-6 tabular-nums">
                                        Thank you for reaching out. We will respond directly to <strong className="text-[var(--text-primary)]">{email}</strong> within 24 hours.
                                    </p>
                                    <button
                                        onClick={() => { setIsSuccess(false); setFirstName(''); setLastName(''); setEmail(''); setSubject('General Inquiry'); setMessage('') }}
                                        className="px-6 py-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:border-[#FF9F0A]/50 text-[var(--text-primary)] text-xs font-semibold transition-all"
                                    >
                                        Send Another Message
                                    </button>
                                </div>
                            ) : (
                                <form className="space-y-5" onSubmit={handleSubmit}>
                                    {error && (
                                        <div className="p-4 bg-[#FF375F]/10 border border-[#FF375F]/25 rounded-xl text-[#FF375F] text-xs font-semibold">
                                            {error}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label className="block text-[11px] font-semibold tracking-wider uppercase text-[var(--text-secondary)] mb-2">
                                                First Name <span className="text-[#FF375F]">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={firstName}
                                                onChange={e => setFirstName(e.target.value)}
                                                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A] transition-colors"
                                                placeholder="e.g. Rahul"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-semibold tracking-wider uppercase text-[var(--text-secondary)] mb-2">
                                                Last Name
                                            </label>
                                            <input
                                                type="text"
                                                value={lastName}
                                                onChange={e => setLastName(e.target.value)}
                                                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A] transition-colors"
                                                placeholder="e.g. Sharma"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-[11px] font-semibold tracking-wider uppercase text-[var(--text-secondary)] mb-2">
                                            Email Address <span className="text-[#FF375F]">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A] transition-colors"
                                            placeholder="rahul@example.com"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[11px] font-semibold tracking-wider uppercase text-[var(--text-secondary)] mb-2">
                                            Subject
                                        </label>
                                        <select
                                            value={subject}
                                            onChange={e => setSubject(e.target.value)}
                                            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A] transition-colors"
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
                                        <label className="block text-[11px] font-semibold tracking-wider uppercase text-[var(--text-secondary)] mb-2">
                                            Message <span className="text-[#FF375F]">*</span>
                                        </label>
                                        <textarea
                                            rows={5}
                                            required
                                            value={message}
                                            onChange={e => setMessage(e.target.value)}
                                            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A] transition-colors resize-none"
                                            placeholder="How can we help you?"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-semibold text-sm transition-all active:scale-[0.98] shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] disabled:opacity-50"
                                    >
                                        {isSubmitting ? (
                                            <span>Sending message...</span>
                                        ) : (
                                            <>
                                                <Send className="w-4 h-4" aria-hidden="true" />
                                                <span>Send Message</span>
                                            </>
                                        )}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}
