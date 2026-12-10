'use client'

import { useState, useMemo } from 'react'
import {
    BookOpen,
    Shield,
    FileQuestion,
    ArrowRight,
    FileText,
    Plus,
    Minus,
    Heart,
    CheckCircle2,
    Loader2,
    IndianRupee,
    Sparkles,
    Search,
    Coffee
} from 'lucide-react'
import Link from 'next/link'

declare global {
    interface Window {
        Razorpay: any;
    }
}

const FAQ_TOPICS = ['All', 'Students', 'Owners', 'Safety'] as const
type FaqTopic = typeof FAQ_TOPICS[number]

export default function HelpPage() {
    const [openFaq, setOpenFaq] = useState<number | null>(0)
    const [activeTopic, setActiveTopic] = useState<FaqTopic>('All')
    const [faqSearch, setFaqSearch] = useState('')
    const [donateAmount, setDonateAmount] = useState(49)
    const [customAmount, setCustomAmount] = useState('')
    const [isDonating, setIsDonating] = useState(false)
    const [donateSuccess, setDonateSuccess] = useState(false)

    const PRESET_AMOUNTS = [29, 49, 99, 199]

    const faqs = useMemo(() => [
        {
            topic: 'Owners' as const,
            q: "How do I list my property?",
            a: "Tap 'List Room' in the navigation bar, sign in, and submit your property details, rent, and photos."
        },
        {
            topic: 'Students' as const,
            q: "Is Kanelijo free to use?",
            a: "Yes. Students browse and contact owners for free, and owners list rooms, PGs, and properties with zero brokerage."
        },
        {
            topic: 'Students' as const,
            q: "How do I contact an owner?",
            a: "Open any listing and tap 'Contact Owner' to view their phone number or message them directly."
        },
        {
            topic: 'Safety' as const,
            q: "What does 'Verified Listing' mean?",
            a: "Our team manually checks owner identity and property details to reduce fake or misleading listings."
        },
        {
            topic: 'Students' as const,
            q: "Can I save rooms to view later?",
            a: "Yes. Tap the heart icon on any listing to save it to your Dashboard."
        }
    ], [])

    const filteredFaqs = useMemo(() => {
        const q = faqSearch.trim().toLowerCase()
        return faqs.filter((item) => {
            const matchesTopic = activeTopic === 'All' || item.topic === activeTopic
            const matchesQuery = !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
            return matchesTopic && matchesQuery
        })
    }, [faqs, activeTopic, faqSearch])

    const handleDonate = async () => {
        const finalAmount = customAmount ? parseInt(customAmount) : donateAmount
        if (!finalAmount || finalAmount < 1) return

        setIsDonating(true)

        try {
            const orderRes = await fetch('/api/razorpay/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: finalAmount, paymentFor: 'donation' }),
            })

            if (!orderRes.ok) throw new Error('Failed to create order')

            const { orderId, keyId } = await orderRes.json()

            const options = {
                key: keyId,
                amount: finalAmount * 100,
                currency: 'INR',
                name: 'Kanelijo',
                description: `Support Kanelijo — ₹${finalAmount}`,
                order_id: orderId,
                handler: function () {
                    setDonateSuccess(true)
                    setIsDonating(false)
                },
                modal: {
                    ondismiss: function () {
                        setIsDonating(false)
                    }
                },
                theme: {
                    color: '#B24B2B',
                },
            }

            const rzp = new window.Razorpay(options)
            rzp.on('payment.failed', function () {
                setIsDonating(false)
            })
            rzp.open()
        } catch {
            setIsDonating(false)
            alert('Something went wrong. Please try again.')
        }
    }

    return (
        <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen py-10 sm:py-14 px-4 sm:px-6">
            <div className="max-w-5xl mx-auto">

                {/* Header */}
                <div className="text-center max-w-2xl mx-auto mb-10">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                        Help Center
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] tracking-[-0.03em] mb-3">
                        Help &amp; Support
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                        Quick answers, practical guides, and ways to keep Kanelijo free for students.
                    </p>
                </div>

                {/* Support Kanelijo — Soft Sage Card */}
                <section className="bg-[#EEF3ED] dark:bg-[#192018] border border-[var(--border-subtle)] rounded-2xl p-6 sm:p-9 flex flex-col lg:flex-row items-center gap-8 mb-10">
                    <div className="flex-1 text-center lg:text-left">
                        <div className="w-10 h-10 rounded-xl bg-white/85 dark:bg-white/10 inline-flex items-center justify-center mb-4 text-[#4B6B46] dark:text-[#81A97B]">
                            <Heart className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] tracking-[-0.025em] mb-2.5">
                            Support Kanelijo
                        </h2>
                        <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-relaxed mb-6 max-w-xl mx-auto lg:mx-0">
                            Help our student team cover hosting and in-person room checks. Contributions start at ₹29.
                        </p>

                        {donateSuccess ? (
                            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-5 inline-flex items-center gap-3 text-left">
                                <CheckCircle2 className="w-6 h-6 text-[#4B6B46] dark:text-[#81A97B] shrink-0" aria-hidden="true" />
                                <div>
                                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">Thank you for supporting Kanelijo</h3>
                                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">Your contribution directly supports student verification and hosting.</p>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="flex flex-wrap justify-center lg:justify-start gap-2 mb-4">
                                    {PRESET_AMOUNTS.map(amt => {
                                        const isSelected = donateAmount === amt && !customAmount
                                        return (
                                            <button
                                                key={amt}
                                                type="button"
                                                onClick={() => { setDonateAmount(amt); setCustomAmount('') }}
                                                className={`px-4 py-2 rounded-full font-semibold text-xs sm:text-sm tabular-nums transition-colors ${
                                                    isSelected
                                                        ? 'bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413]'
                                                        : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                                                }`}
                                            >
                                                ₹{amt}
                                            </button>
                                        )
                                    })}
                                    <input
                                        type="number"
                                        placeholder="Custom ₹"
                                        value={customAmount}
                                        onChange={(e) => setCustomAmount(e.target.value)}
                                        className="px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-semibold text-xs sm:text-sm w-28 focus:outline-none focus:border-[#4B6B46] placeholder:text-[var(--text-secondary)] tabular-nums"
                                        min={1}
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={handleDonate}
                                    disabled={isDonating}
                                    className="rounded-full bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white font-semibold py-2.5 px-6 transition-colors inline-flex items-center justify-center gap-2 w-full sm:w-auto disabled:opacity-60 text-sm tabular-nums"
                                >
                                    {isDonating ? (
                                        <><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Processing...</>
                                    ) : (
                                        <><Coffee className="w-4 h-4" aria-hidden="true" /> Contribute ₹{customAmount || donateAmount}</>
                                    )}
                                </button>
                            </>
                        )}
                    </div>

                    {/* Factual commitments grid */}
                    <div className="shrink-0 grid grid-cols-2 gap-3 w-full lg:w-auto">
                        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4 text-center min-w-[125px]">
                            <Sparkles className="w-4 h-4 text-[#4B6B46] dark:text-[#81A97B] mx-auto mb-1.5" aria-hidden="true" />
                            <p className="text-lg font-semibold text-[var(--text-primary)]">Free</p>
                            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">For students</p>
                        </div>
                        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4 text-center min-w-[125px]">
                            <Shield className="w-4 h-4 text-[#4B6B46] dark:text-[#81A97B] mx-auto mb-1.5" aria-hidden="true" />
                            <p className="text-lg font-semibold text-[var(--text-primary)]">Verified</p>
                            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">Manual checks</p>
                        </div>
                        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4 text-center min-w-[125px]">
                            <Heart className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B] mx-auto mb-1.5" aria-hidden="true" />
                            <p className="text-lg font-semibold text-[var(--text-primary)]">No Ads</p>
                            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">Zero spam</p>
                        </div>
                        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4 text-center min-w-[125px]">
                            <IndianRupee className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B] mx-auto mb-1.5" aria-hidden="true" />
                            <p className="text-lg font-semibold text-[var(--text-primary)] tabular-nums">₹0</p>
                            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">Brokerage</p>
                        </div>
                    </div>
                </section>

                {/* Guides Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
                    <div className="bg-[var(--bg-surface)] p-6 rounded-2xl border border-[var(--border-subtle)]">
                        <div className="w-10 h-10 bg-[#FAF0E9] dark:bg-[#231B16] text-[#B24B2B] dark:text-[#E07A5B] rounded-xl flex items-center justify-center mb-4">
                            <BookOpen className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-1.5">
                            Student Guide
                        </h3>
                        <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-5">
                            Spot scams early, negotiate rent fairly, and pick student-friendly neighborhoods.
                        </p>
                        <Link
                            href="/help/student-guide"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[#B24B2B] transition-colors"
                        >
                            <span>Read guide</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="bg-[var(--bg-surface)] p-6 rounded-2xl border border-[var(--border-subtle)]">
                        <div className="w-10 h-10 bg-[#F4F1FA] dark:bg-[#211D2C] text-[#634FA2] dark:text-[#B4A6E3] rounded-xl flex items-center justify-center mb-4">
                            <FileText className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-1.5">
                            Owner Handbook
                        </h3>
                        <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-5">
                            Take clear daylight photos, write honest listings, and set simple tenant rules.
                        </p>
                        <Link
                            href="/help/owner-handbook"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[#B24B2B] transition-colors"
                        >
                            <span>Read handbook</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                        </Link>
                    </div>
                </div>

                {/* FAQ Section */}
                <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                        <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] flex items-center gap-2">
                            <FileQuestion className="w-5 h-5 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                            <span>Frequently Asked Questions</span>
                        </h2>

                        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="FAQ topic filter">
                            {FAQ_TOPICS.map((topic) => {
                                const active = activeTopic === topic
                                return (
                                    <button
                                        key={topic}
                                        type="button"
                                        role="tab"
                                        aria-selected={active}
                                        onClick={() => { setActiveTopic(topic); setOpenFaq(0) }}
                                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                                            active
                                                ? 'bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413]'
                                                : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                        }`}
                                    >
                                        {topic}
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    <div className="relative mb-5">
                        <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
                        <input
                            type="text"
                            value={faqSearch}
                            onChange={(e) => setFaqSearch(e.target.value)}
                            placeholder="Search help topics, listings, verification..."
                            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-11 pr-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#B24B2B] transition-colors"
                        />
                    </div>

                    <div className="space-y-3">
                        {filteredFaqs.length === 0 ? (
                            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
                                <p className="text-sm text-[var(--text-secondary)]">
                                    No matching questions. Try clearing your search or switching topics.
                                </p>
                            </div>
                        ) : (
                            filteredFaqs.map((faq, idx) => {
                                const isOpen = openFaq === idx
                                return (
                                    <div
                                        key={faq.q}
                                        className={`bg-[var(--bg-surface)] border rounded-2xl overflow-hidden transition-colors ${
                                            isOpen
                                                ? 'border-[var(--border-strong)]'
                                                : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setOpenFaq(isOpen ? null : idx)}
                                            aria-expanded={isOpen}
                                            className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between text-left focus:outline-none"
                                        >
                                            <span className="font-semibold text-[var(--text-primary)] text-sm sm:text-base pr-4">
                                                {faq.q}
                                            </span>
                                            <span
                                                className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                                                    isOpen
                                                        ? 'bg-[#FAF0E9] dark:bg-[#231B16] text-[#B24B2B] dark:text-[#E07A5B]'
                                                        : 'bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                                                }`}
                                            >
                                                {isOpen ? (
                                                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                                                ) : (
                                                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                                )}
                                            </span>
                                        </button>
                                        <div
                                            className={`px-5 sm:px-6 text-sm text-[var(--text-secondary)] leading-relaxed overflow-hidden transition-all duration-200 ${
                                                isOpen ? 'max-h-48 pb-5 opacity-100' : 'max-h-0 pb-0 opacity-0'
                                            }`}
                                        >
                                            <p className="border-t border-[var(--border-subtle)] pt-3.5">{faq.a}</p>
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </div>
                </div>

            </div>
        </div>
    )
}
