'use client'

import { useState } from 'react'
import Image from 'next/image'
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

            // Fire-and-forget: send email notification to Kanelijo team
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
        <div className="min-h-screen bg-white pb-24">
            
            {/* Hero Banner — fills the empty space at top, SupportSection style */}
            <div className="w-full overflow-hidden border-b border-gray-200 mb-10">
                <div className="relative w-full h-52 md:h-72">
                    <Image
                        src="/become-host.png"
                        alt="Kanelijo — Get in Touch"
                        fill
                        className="object-cover object-center"
                        priority
                        sizes="100vw"
                    />
                    {/* Dark gradient so heading text overlay is readable */}
                    <div className="absolute inset-0 bg-gradient-to-r from-gray-900/75 via-gray-900/40 to-transparent" />
                    {/* Bottom fade into page */}
                    <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent" />
                    {/* Heading overlaid on image */}
                    <div className="absolute inset-0 flex flex-col justify-end px-6 md:px-16 pb-8">
                        <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2">Get in Touch</h1>
                        <p className="text-white/80 text-lg max-w-xl">Have a question about a property, or need help managing your listings? Our team is here.</p>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

                    {/* Contact Info Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white p-6 rounded-xl border border-gray-200">
                            <h3 className="text-xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Contact Details</h3>

                            <div className="space-y-6">
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center flex-shrink-0">
                                        <Mail className="w-5 h-5 text-[#E83A30]" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">Main Email</p>
                                        <a href="mailto:kannelijo@gmail.com" className="text-gray-600 hover:text-[#E83A30] transition-colors">kannelijo@gmail.com</a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center flex-shrink-0">
                                        <Mail className="w-5 h-5 text-[#E83A30]" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">Team Support</p>
                                        <a href="mailto:onlyteam43@gmail.com" className="text-gray-600 hover:text-[#E83A30] transition-colors">onlyteam43@gmail.com</a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center flex-shrink-0">
                                        <MessageCircle className="w-5 h-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">WhatsApp</p>
                                        <a href="https://wa.me/919179960232" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-green-600 transition-colors">+91 91799 60232</a>
                                        <p className="text-xs text-gray-400 mt-1">Usually replies within hours</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                                        <Phone className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">Phone</p>
                                        <a href="tel:+919179960232" className="text-gray-600 hover:text-blue-600 transition-colors">+91 91799 60232</a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center flex-shrink-0">
                                        <MapPin className="w-5 h-5 text-[#E83A30]" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">Address</p>
                                        <p className="text-gray-600">Kanelijo<br />Sehore, Madhya Pradesh<br />466115</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-white p-8 md:p-10 rounded-xl border border-gray-200">
                            <h2 className="text-2xl font-bold text-gray-900 mb-8">Send us a message</h2>

                            {isSuccess ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-5">
                                        <CheckCircle2 className="w-10 h-10 text-green-600" />
                                    </div>
                                    <h3 className="text-2xl font-black text-gray-900 mb-2">Message Sent!</h3>
                                    <p className="text-gray-500 font-medium max-w-sm">
                                        Thank you for reaching out. We'll get back to you at <strong>{email}</strong> within 24–48 hours.
                                    </p>
                                    <button
                                        onClick={() => { setIsSuccess(false); setFirstName(''); setLastName(''); setEmail(''); setSubject('General Inquiry'); setMessage('') }}
                                        className="mt-8 px-6 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
                                    >
                                        Send Another Message
                                    </button>
                                </div>
                            ) : (
                                <form className="space-y-6" onSubmit={handleSubmit}>
                                    {error && (
                                        <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm font-semibold">
                                            {error}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                First Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={firstName}
                                                onChange={e => setFirstName(e.target.value)}
                                                className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                                                placeholder="Rahul"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Last Name</label>
                                            <input
                                                type="text"
                                                value={lastName}
                                                onChange={e => setLastName(e.target.value)}
                                                className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                                                placeholder="Sharma"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Email Address <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                            className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                                            placeholder="rahul@example.com"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
                                        <select
                                            value={subject}
                                            onChange={e => setSubject(e.target.value)}
                                            className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                                        >
                                            <option>General Inquiry</option>
                                            <option>Report a Property or User</option>
                                            <option>Listing Help</option>
                                            <option>Join the Team</option>
                                            <option>Feature Request</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Message <span className="text-red-500">*</span>
                                        </label>
                                        <textarea
                                            rows={5}
                                            required
                                            value={message}
                                            onChange={e => setMessage(e.target.value)}
                                            className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors resize-none"
                                            placeholder="How can we help you?"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-lg px-4 py-3.5 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed active:scale-[0.97]"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <svg className="animate-spin w-4 h-4 text-white flex-shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                                                </svg>
                                                <span>Sending<span className="loading-dots" /></span>
                                            </>
                                        ) : (
                                            <>
                                                <Send className="w-5 h-5" /> Send Message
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
