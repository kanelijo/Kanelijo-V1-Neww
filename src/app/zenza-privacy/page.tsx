'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ShieldCheck, Mail, Globe, X, CheckCircle2, Loader2, Lock, EyeOff, AlertTriangle, MessageSquare, ChevronLeft } from 'lucide-react'

export default function ZenzaPrivacyPage() {
    // Contact Modal states
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)
    const [submitError, setSubmitError] = useState('')

    const handleOpenModal = () => {
        setIsModalOpen(true)
        setIsSuccess(false)
        setSubmitError('')
        setName('')
        setEmail('')
        setMessage('')
    }

    const handleSubmitReport = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!name.trim() || !email.trim() || !message.trim()) {
            setSubmitError('Please fill in all required fields.')
            return
        }

        setSubmitError('')
        setIsSubmitting(true)

        try {
            const res = await fetch('/api/email/zenza', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim() })
            })

            const data = await res.json()
            if (!res.ok) {
                throw new Error(data.error || 'Failed to submit report.')
            }

            setIsSuccess(true)
            setTimeout(() => {
                setIsModalOpen(false)
                setIsSuccess(false)
            }, 2500)
        } catch (err: any) {
            setSubmitError(err.message || 'Something went wrong. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="bg-gray-50 min-h-screen pb-24 pt-28">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Back Link */}
                <div className="mb-6">
                    <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-[#E83A30] transition-colors">
                        <ChevronLeft className="w-4 h-4" /> Back to Home
                    </Link>
                </div>

                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-[#E83A30] to-[#F0994E] rounded-2xl shadow-lg shadow-[#E83A30]/20 mb-5">
                        <ShieldCheck className="w-7 h-7 text-white" />
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black text-gray-900 tracking-tight mb-3">Zenza App Privacy & Student Safety Policy</h1>
                    <p className="text-gray-500 font-bold">Last Updated: August 10, 2026</p>
                    <p className="mt-4 text-gray-600 max-w-2xl mx-auto leading-relaxed text-sm md:text-base">
                        Welcome to <strong>Zenza</strong> (the "Application"), developed by Kanelijo. We are committed to protecting the privacy and ensuring the physical and digital safety of our students. This Privacy & Safety Policy outlines how we collect, use, and protect your information, and the safety controls available inside the student communication system.
                    </p>
                </div>

                {/* Main Content Container */}
                <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 p-8 sm:p-12 space-y-12">
                    
                    {/* Section 1 */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-black text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                            <span className="text-[#E83A30]">1.</span> Information We Collect
                        </h2>
                        <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                            To provide a secure and registered learning environment, we collect:
                        </p>
                        <ul className="space-y-3">
                            <li className="flex gap-3 text-gray-600 leading-relaxed text-sm md:text-base">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#E83A30] flex-shrink-0 mt-2.5"></span>
                                <span><strong>Student Account Information:</strong> Name, enrollment ID, batch name, mobile number, and profile picture provided by your <strong>coaching institute</strong>.</span>
                            </li>
                            <li className="flex gap-3 text-gray-600 leading-relaxed text-sm md:text-base">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#E83A30] flex-shrink-0 mt-2.5"></span>
                                <span><strong>Device Information:</strong> Push notification tokens and device IDs to ensure secure, authorized logins.</span>
                            </li>
                            <li className="flex gap-3 text-gray-600 leading-relaxed text-sm md:text-base">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#E83A30] flex-shrink-0 mt-2.5"></span>
                                <span><strong>Chat Logs:</strong> Text messages exchanged between students inside the Peer Chat feature. Messages are encrypted in transit and at rest.</span>
                            </li>
                        </ul>
                    </div>

                    {/* Section 2 */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-black text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                            <span className="text-[#E83A30]">2.</span> Student Conduct & Zero-Tolerance Policy
                        </h2>
                        <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                            The Peer Chat system is designed strictly for academic discussions, sharing study materials, and resolving doubts. We maintain a <strong>Zero-Tolerance Policy</strong> for abusive behavior. The following activities are strictly prohibited:
                        </p>
                        <ul className="space-y-3">
                            <li className="flex gap-3 text-gray-600 leading-relaxed text-sm md:text-base">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0 mt-2.5"></span>
                                <span>Sending harassing, threatening, bullying, or offensive messages.</span>
                            </li>
                            <li className="flex gap-3 text-gray-600 leading-relaxed text-sm md:text-base">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0 mt-2.5"></span>
                                <span>Sharing explicit, adult, or non-educational media/images.</span>
                            </li>
                            <li className="flex gap-3 text-gray-600 leading-relaxed text-sm md:text-base">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0 mt-2.5"></span>
                                <span>Spamming other students with advertisements, external links, or promotional content.</span>
                            </li>
                            <li className="flex gap-3 text-gray-600 leading-relaxed text-sm md:text-base">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0 mt-2.5"></span>
                                <span>Impersonating other students, tutors, or coaching staff.</span>
                            </li>
                        </ul>
                        <p className="text-red-650 bg-red-50 p-4 rounded-2xl text-sm font-semibold border border-red-100">
                            ⚠️ Violation of these rules will result in the <strong>immediate suspension</strong> of the student's account and termination of physical and digital campus privileges.
                        </p>
                    </div>

                    {/* Section 3 */}
                    <div className="space-y-6">
                        <h2 className="text-xl font-black text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                            <span className="text-[#E83A30]">3.</span> Student Safety Features: Blocking & Reporting
                        </h2>
                        <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                            To protect our student community, the Application includes native safety controls that are active 24/7:
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                            <div className="bg-gray-50 border border-gray-100 p-6 rounded-2xl space-y-3">
                                <h3 className="font-bold text-gray-900 flex items-center gap-2 text-base">
                                    <EyeOff className="w-5 h-5 text-gray-600" /> 🚫 The Block Feature
                                </h3>
                                <p className="text-gray-500 text-xs md:text-sm leading-relaxed">
                                    If a student does not wish to communicate with a peer, they can <strong>Block</strong> them at any time:
                                </p>
                                <ul className="space-y-2 text-xs md:text-sm text-gray-500">
                                    <li className="flex items-start gap-2">
                                        <span className="text-gray-400 mt-1">▪</span>
                                        <span>Once blocked, the blocked user can no longer view the student's profile, digital card, online status, or send them any messages.</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-gray-400 mt-1">▪</span>
                                        <span>Blocking is immediate and does not notify the blocked user.</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-gray-400 mt-1">▪</span>
                                        <span>A user can manage their blocked list and unblock users at their discretion.</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-orange-50/30 border border-orange-100/50 p-6 rounded-2xl space-y-3">
                                <h3 className="font-bold text-gray-900 flex items-center gap-2 text-base">
                                    <AlertTriangle className="w-5 h-5 text-[#E83A30]" /> 📢 The Report Feature
                                </h3>
                                <p className="text-gray-500 text-xs md:text-sm leading-relaxed">
                                    If a student encounters inappropriate behavior, offensive language, or a violation of our conduct rules, they can <strong>Report</strong> the offending user:
                                </p>
                                <ul className="space-y-2 text-xs md:text-sm text-gray-500">
                                    <li className="flex items-start gap-2">
                                        <span className="text-gray-400 mt-1">▪</span>
                                        <span>Tapping the "Report" button on a user's profile or chat bubble instantly logs the report.</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-gray-400 mt-1">▪</span>
                                        <span>The report, along with the recent message history, is immediately forwarded to the <strong>Coaching Center Administration</strong> panel for human review.</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-gray-400 mt-1">▪</span>
                                        <span>Our moderation team reviews all reports within 24 hours. Offending users will be warned, temporarily suspended, or permanently banned in line with our <strong>User-Generated Content Moderation</strong> protocols.</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Section 4 */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-black text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                            <span className="text-[#E83A30]">4.</span> How We Use and Share Your Data
                        </h2>
                        <ul className="space-y-3">
                            <li className="flex gap-3 text-gray-600 leading-relaxed text-sm md:text-base">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#E83A30] flex-shrink-0 mt-2.5"></span>
                                <span><strong>No Third-Party Sharing:</strong> We do not sell, rent, or trade student data, profile details, or chat histories to advertisers or external companies.</span>
                            </li>
                            <li className="flex gap-3 text-gray-600 leading-relaxed text-sm md:text-base">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#E83A30] flex-shrink-0 mt-2.5"></span>
                                <span><strong>Coaching Moderation:</strong> Chat histories are private to the sender and receiver. Coaching administrators will only access conversation logs when an official "Abuse Report" is submitted by a student.</span>
                            </li>
                        </ul>
                    </div>

                    {/* Section 5 */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-black text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                            <span className="text-[#E83A30]">5.</span> Data Deletion and Account Removal
                        </h2>
                        <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                            Students have full control over their personal data.
                        </p>
                        <ul className="space-y-3">
                            <li className="flex gap-3 text-gray-600 leading-relaxed text-sm md:text-base">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#E83A30] flex-shrink-0 mt-2.5"></span>
                                <span><strong>Self-Service Deletion:</strong> You can request account deletion at any time directly through the app settings.</span>
                            </li>
                            <li className="flex gap-3 text-gray-600 leading-relaxed text-sm md:text-base">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#E83A30] flex-shrink-0 mt-2.5"></span>
                                <span><strong>Data Erasure:</strong> Upon account deletion, all personal profile records, device identifiers, and chat history are permanently purged from our active databases within 14 days, in compliance with standard data protection laws.</span>
                            </li>
                        </ul>
                    </div>

                    {/* Section 6 */}
                    <div className="bg-gray-50 border border-gray-100 rounded-3xl p-6 sm:p-8 space-y-6">
                        <h2 className="text-xl font-black text-gray-900 flex items-center gap-2 border-b border-gray-200 pb-3">
                            <span className="text-[#E83A30]">6.</span> Contact Us & Support
                        </h2>
                        <p className="text-gray-500 text-xs md:text-sm leading-relaxed">
                            For any privacy questions, safety concerns, or to report an issue, please contact our administration at:
                        </p>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4">
                            <div className="space-y-2">
                                <div className="flex items-center gap-2.5 text-sm font-semibold text-gray-700">
                                    <Mail className="w-4 h-4 text-[#E83A30]" />
                                    <span>Emails: <a href="mailto:kannelijo@gmail.com" className="text-gray-600 hover:text-[#E83A30] transition-colors underline">kannelijo@gmail.com</a> / <a href="mailto:onlyteam43@gmail.com" className="text-gray-600 hover:text-[#E83A30] transition-colors underline">onlyteam43@gmail.com</a></span>
                                </div>
                                <div className="flex items-center gap-2.5 text-sm font-semibold text-gray-700">
                                    <Globe className="w-4 h-4 text-[#E83A30]" />
                                    <span>Website: <a href="https://kanelijo.com" className="text-gray-600 hover:text-[#E83A30] transition-colors underline">kanelijo.com</a></span>
                                </div>
                            </div>

                            <button
                                onClick={handleOpenModal}
                                className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white px-5 py-3 rounded-2xl font-bold text-sm shadow-md hover:scale-105 transition-all flex items-center gap-2"
                            >
                                <MessageSquare className="w-4 h-4" />
                                Report Issue / Safety Concerns
                            </button>
                        </div>
                    </div>

                </div>

            </div>

            {/* Custom Contact & Report Popover Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 relative border border-gray-100">
                        
                        {/* Header */}
                        <div className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] px-6 py-5 flex items-center justify-between text-white">
                            <div>
                                <h3 className="font-black text-lg">Report Issue / Safety Help</h3>
                                <p className="text-white/80 text-xs font-semibold">Dispatched directly to onlyteam43@gmail.com</p>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-6">
                            {isSuccess ? (
                                <div className="text-center py-8 space-y-3">
                                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                                        <CheckCircle2 className="w-8 h-8 text-green-600" />
                                    </div>
                                    <h4 className="font-black text-gray-900 text-lg">Report Submitted!</h4>
                                    <p className="text-sm text-gray-500 max-w-xs mx-auto">
                                        We have received your issue request and will investigate and follow up with you within 24 hours.
                                    </p>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmitReport} className="space-y-4">
                                    {/* Name */}
                                    <div>
                                        <label className="text-xs font-bold text-gray-555 uppercase tracking-wider mb-2 block">
                                            Your Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={name}
                                            onChange={e => setName(e.target.value)}
                                            placeholder="Enter your name"
                                            className="w-full bg-gray-50 border border-gray-200 text-gray-905 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                                        />
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label className="text-xs font-bold text-gray-555 uppercase tracking-wider mb-2 block">
                                            Your Email <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                            placeholder="Enter your email address"
                                            className="w-full bg-gray-50 border border-gray-200 text-gray-905 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                                        />
                                    </div>

                                    {/* Message */}
                                    <div>
                                        <label className="text-xs font-bold text-gray-555 uppercase tracking-wider mb-2 block">
                                            Describe the Safety Issue or Report <span className="text-red-500">*</span>
                                        </label>
                                        <textarea
                                            rows={4}
                                            required
                                            value={message}
                                            onChange={e => setMessage(e.target.value)}
                                            placeholder="Please describe the issue, username or content you wish to report in detail..."
                                            className="w-full bg-gray-50 border border-gray-200 text-gray-905 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors resize-none"
                                        />
                                    </div>

                                    {submitError && <p className="text-red-600 text-xs font-semibold">{submitError}</p>}

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white font-black rounded-xl py-3 text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all disabled:opacity-70"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Submitting Report...
                                            </>
                                        ) : 'Submit Report'}
                                    </button>
                                </form>
                            )}
                        </div>

                    </div>
                </div>
            )}
        </div>
    )
}
