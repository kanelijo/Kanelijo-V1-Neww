'use client'

import { useState } from 'react'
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
        <div className="min-h-screen bg-[#FAF9F6] text-[#1A1A1A] pb-24 selection:bg-[#E86043] selection:text-white">
            
            {/* Editorial Header matching SecureBox design */}
            <div className="border-b border-stone-200/80 bg-[#FAF9F6] pt-12 pb-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <p className="text-xs font-black tracking-widest uppercase text-stone-500 mb-3">
                        WE ARE HERE TO HELP
                    </p>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif tracking-tight text-[#111111] leading-tight font-normal mb-3">
                        Get in touch.
                    </h1>
                    <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-2xl font-normal">
                        Have questions about verified properties, listing your home, or need technical help? Our team is always here for you.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                    {/* Contact Info Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white p-7 sm:p-8 rounded-[32px] border border-stone-200/80 shadow-xs">
                            <h3 className="font-serif text-xl font-normal text-[#111111] mb-6 border-b border-stone-100 pb-4">
                                Contact details
                            </h3>

                            <div className="space-y-6">
                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center flex-shrink-0">
                                        <Mail className="w-5 h-5 stroke-[2.2]" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-xs uppercase tracking-wider text-stone-500">Main Email</p>
                                        <a href="mailto:kannelijo@gmail.com" className="text-stone-900 font-medium text-sm hover:text-[#D95338] transition-colors">
                                            kannelijo@gmail.com
                                        </a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center flex-shrink-0">
                                        <Mail className="w-5 h-5 stroke-[2.2]" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-xs uppercase tracking-wider text-stone-500">Team Support</p>
                                        <a href="mailto:onlyteam43@gmail.com" className="text-stone-900 font-medium text-sm hover:text-[#D95338] transition-colors">
                                            onlyteam43@gmail.com
                                        </a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center flex-shrink-0">
                                        <MessageCircle className="w-5 h-5 stroke-[2.2]" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-xs uppercase tracking-wider text-stone-500">WhatsApp</p>
                                        <a href="https://wa.me/919179960232" target="_blank" rel="noopener noreferrer" className="text-stone-900 font-medium text-sm hover:text-emerald-600 transition-colors">
                                            +91 91799 60232
                                        </a>
                                        <p className="text-[11px] text-stone-400 mt-0.5">Usually replies within hours</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center flex-shrink-0">
                                        <Phone className="w-5 h-5 stroke-[2.2]" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-xs uppercase tracking-wider text-stone-500">Phone</p>
                                        <a href="tel:+919179960232" className="text-stone-900 font-medium text-sm hover:text-blue-600 transition-colors">
                                            +91 91799 60232
                                        </a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center flex-shrink-0">
                                        <MapPin className="w-5 h-5 stroke-[2.2]" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-xs uppercase tracking-wider text-stone-500">Address</p>
                                        <p className="text-stone-700 text-sm leading-relaxed">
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
                        <div className="bg-white p-8 sm:p-10 rounded-[36px] border border-stone-200/80 shadow-xs">
                            <h2 className="font-serif text-2xl font-normal text-[#111111] mb-2">
                                Send us a message
                            </h2>
                            <p className="text-stone-500 text-sm mb-8">
                                Fill in the details below and an organizer will get in touch shortly.
                            </p>

                            {isSuccess ? (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <div className="w-16 h-16 bg-[#FDECE7] text-[#D95338] rounded-2xl flex items-center justify-center mb-4">
                                        <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
                                    </div>
                                    <h3 className="text-2xl font-serif text-[#111111] font-normal mb-2">Message Received</h3>
                                    <p className="text-stone-500 text-sm max-w-sm mb-6">
                                        Thank you for reaching out. We will respond directly to <strong>{email}</strong> within 24 hours.
                                    </p>
                                    <button
                                        onClick={() => { setIsSuccess(false); setFirstName(''); setLastName(''); setEmail(''); setSubject('General Inquiry'); setMessage('') }}
                                        className="px-6 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-all"
                                    >
                                        Send Another Message
                                    </button>
                                </div>
                            ) : (
                                <form className="space-y-5" onSubmit={handleSubmit}>
                                    {error && (
                                        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-xs font-bold">
                                            {error}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label className="block text-xs font-black tracking-widest uppercase text-stone-500 mb-2">
                                                First Name <span className="text-[#D95338]">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={firstName}
                                                onChange={e => setFirstName(e.target.value)}
                                                className="w-full bg-stone-50 border border-stone-200 text-stone-900 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 transition-colors"
                                                placeholder="e.g. Rahul"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-black tracking-widest uppercase text-stone-500 mb-2">Last Name</label>
                                            <input
                                                type="text"
                                                value={lastName}
                                                onChange={e => setLastName(e.target.value)}
                                                className="w-full bg-stone-50 border border-stone-200 text-stone-900 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 transition-colors"
                                                placeholder="e.g. Sharma"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-black tracking-widest uppercase text-stone-500 mb-2">
                                            Email Address <span className="text-[#D95338]">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                            className="w-full bg-stone-50 border border-stone-200 text-stone-900 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 transition-colors"
                                            placeholder="rahul@example.com"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-black tracking-widest uppercase text-stone-500 mb-2">Subject</label>
                                        <select
                                            value={subject}
                                            onChange={e => setSubject(e.target.value)}
                                            className="w-full bg-stone-50 border border-stone-200 text-stone-900 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 transition-colors"
                                        >
                                            <option>General Inquiry</option>
                                            <option>Report a Property or User</option>
                                            <option>Listing Help</option>
                                            <option>Join the Team</option>
                                            <option>Feature Request</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-black tracking-widest uppercase text-stone-500 mb-2">
                                            Message <span className="text-[#D95338]">*</span>
                                        </label>
                                        <textarea
                                            rows={5}
                                            required
                                            value={message}
                                            onChange={e => setMessage(e.target.value)}
                                            className="w-full bg-stone-50 border border-stone-200 text-stone-900 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 transition-colors resize-none"
                                            placeholder="How can we help you?"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#111111] hover:bg-black text-white font-bold text-sm transition-transform active:scale-95 shadow-md disabled:opacity-50"
                                    >
                                        {isSubmitting ? (
                                            <span>Sending message...</span>
                                        ) : (
                                            <>
                                                <Send className="w-4 h-4 stroke-[2.2]" />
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
