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
    HeartHandshake,
    Coffee,
    CheckCircle2,
    Loader2,
    IndianRupee,
    Sparkles,
    Heart,
    Search
} from 'lucide-react'
import Link from 'next/link'
import { loadRazorpayScript } from '@/lib/load-razorpay'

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
    const [donateError, setDonateError] = useState('')

    const PRESET_AMOUNTS = [29, 49, 99, 199]

    const faqs = useMemo(() => [
        {
            topic: 'Owners' as const,
            q: "How do I list my property?",
            a: "Simply click on 'List Room' in the top navigation bar. You'll need to create an account first, then you can fill out our 4-step form with your property details, pricing, and amenities."
        },
        {
            topic: 'Students' as const,
            q: "Is Kanelijo free to use?",
            a: "Yes! Kanelijo is 100% free for students and seekers to browse and contact owners, and 100% free for property owners to list rooms, PGs, flats, and properties with zero brokerage."
        },
        {
            topic: 'Students' as const,
            q: "How do I contact an owner?",
            a: "When viewing a room's details, you'll see a 'Contact Owner' button. Clicking this will reveal the owner's phone number or allow you to send them a direct message."
        },
        {
            topic: 'Safety' as const,
            q: "What does 'Verified Listing' mean?",
            a: "A verified listing means our team has manually checked the property details and the owner's identity to ensure the listing is legitimate, reducing the risk of scams."
        },
        {
            topic: 'Students' as const,
            q: "Can I save rooms to view later?",
            a: "Yes! Click the 'Heart' icon on any room card. You can view all your saved properties in your personal Dashboard after logging in."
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
        const finalAmount = customAmount ? Math.round(Number(customAmount)) : donateAmount
        if (!Number.isFinite(finalAmount) || finalAmount < 1) {
            setDonateError('Please enter an amount of at least ₹1.')
            return
        }

        setIsDonating(true)
        setDonateError('')

        try {
            const loaded = await loadRazorpayScript()
            if (!loaded || typeof window.Razorpay !== 'function') {
                throw new Error('Could not load Razorpay checkout. Please check your connection and try again.')
            }

            const orderRes = await fetch('/api/razorpay/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: finalAmount, paymentFor: 'donation' }),
            })

            const orderData = await orderRes.json().catch(() => ({}))
            if (!orderRes.ok) {
                throw new Error(orderData?.error || 'Failed to create order')
            }

            const { orderId, amount: orderAmount, currency, keyId } = orderData

            const options = {
                key: keyId,
                amount: orderAmount ?? Math.round(finalAmount * 100),
                currency: currency || 'INR',
                name: 'Kanelijo',
                description: `Support Kanelijo — ₹${finalAmount}`,
                order_id: orderId,
                handler: async function (response: any) {
                    try {
                        const verifyRes = await fetch('/api/razorpay/verify-payment', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                paymentFor: 'donation',
                                amount: finalAmount,
                            }),
                        })
                        const verifyData = await verifyRes.json().catch(() => ({}))
                        if (verifyRes.ok && verifyData?.success) {
                            setDonateSuccess(true)
                        } else {
                            setDonateError(verifyData?.error || 'Payment received, but verification failed. Please contact support.')
                        }
                    } catch {
                        setDonateError('Payment received, but verification failed. Please contact support.')
                    } finally {
                        setIsDonating(false)
                    }
                },
                modal: {
                    ondismiss: function () {
                        setIsDonating(false)
                    }
                },
                theme: {
                    color: '#FF9F0A',
                },
            }

            const rzp = new window.Razorpay(options)
            rzp.on('payment.failed', function (response: any) {
                setDonateError(response?.error?.description || 'Payment failed. Please try again.')
                setIsDonating(false)
            })
            rzp.open()
        } catch (err: any) {
            setIsDonating(false)
            setDonateError(err?.message || 'Something went wrong. Please try again.')
        }
    }

    return (
        <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen py-10 sm:py-16 px-4 sm:px-6 relative overflow-hidden">
            {/* Warm Mango ambient radial aura */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 h-[360px] w-[780px] -translate-x-1/2 rounded-full opacity-25 blur-[110px] dark:opacity-20"
                style={{
                    background:
                        'radial-gradient(circle, rgba(255,159,10,0.4) 0%, rgba(255,107,74,0.24) 50%, transparent 100%)',
                }}
            />

            <div className="relative z-10 max-w-6xl mx-auto">

                {/* Apple Support Portal Header */}
                <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#FF9F0A] mb-2">
                        Support Center
                    </p>
                    <h1 className="text-3xl sm:text-5xl font-semibold text-[var(--text-primary)] tracking-[-0.035em] mb-4">
                        Help &amp; <span className="mango-text-gradient">Support</span>
                    </h1>
                    <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
                        Everything you need to know about using Kanelijo. Find answers to common questions or support our mission.
                    </p>
                </div>

                {/* ====== SECTION 1: Support Kanelijo (Obsidian Dark Hero Card) ====== */}
                <div className="bg-[#0B0B0F] text-[#F5F5F7] rounded-[24px] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.72)] border border-white/10 p-7 sm:p-12 flex flex-col lg:flex-row items-center gap-8 lg:gap-10 mb-12 relative overflow-hidden">
                    {/* Ambient Mango glow */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-30 blur-[110px]"
                        style={{
                            background: 'radial-gradient(circle, rgba(255,159,10,0.5) 0%, rgba(255,55,95,0.25) 60%, transparent 100%)',
                        }}
                    />

                    <div className="flex-1 text-center lg:text-left relative z-10">
                        <div className="inline-flex items-center gap-2 bg-white/10 text-[#FFB340] px-3.5 py-1.5 rounded-full font-semibold text-xs uppercase tracking-wider mb-5 border border-white/10 backdrop-blur-sm">
                            <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                            <span>Support Our Mission</span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-semibold text-white mb-3 tracking-[-0.03em]">
                            Help Us Keep Kanelijo <span className="mango-text-gradient">Free.</span>
                        </h2>
                        <p className="text-[#A1A1A6] text-sm sm:text-base leading-relaxed mb-7 max-w-xl mx-auto lg:mx-0">
                            Kanelijo is built by a small team dedicated to making student housing easy and transparent. If our platform helped you, consider supporting us to keep the servers running!
                        </p>

                        {donateSuccess ? (
                            <div className="bg-[#30D158]/10 border border-[#30D158]/25 rounded-[20px] p-6 text-center">
                                <CheckCircle2 className="w-9 h-9 text-[#30D158] mx-auto mb-2.5" aria-hidden="true" />
                                <h3 className="text-lg font-semibold text-white mb-1">Thank You!</h3>
                                <p className="text-[#A1A1A6] text-sm">Your support means the world to us.</p>
                            </div>
                        ) : (
                            <>
                                {/* Amount Selector */}
                                <div className="flex flex-wrap justify-center lg:justify-start gap-2 mb-4">
                                    {PRESET_AMOUNTS.map(amt => (
                                        <button
                                            key={amt}
                                            onClick={() => { setDonateAmount(amt); setCustomAmount('') }}
                                            className={`px-4 py-2 rounded-full font-semibold text-xs sm:text-sm tabular-nums transition-all ${
                                                donateAmount === amt && !customAmount
                                                    ? 'bg-[#F5F5F7] text-[#0B0B0F] shadow-sm'
                                                    : 'bg-white/10 text-white border border-white/15 hover:bg-white/15'
                                            }`}
                                        >
                                            ₹{amt}
                                        </button>
                                    ))}
                                    <input
                                        type="number"
                                        inputMode="numeric"
                                        step={1}
                                        placeholder="Custom ₹"
                                        value={customAmount}
                                        onChange={(e) => { setCustomAmount(e.target.value); setDonateError('') }}
                                        className="px-4 py-2 rounded-full bg-[#15151A] border border-white/15 text-white font-semibold text-xs sm:text-sm w-28 focus:outline-none focus:border-[#FF9F0A] placeholder:text-[#98989F] tabular-nums"
                                        min={1}
                                    />
                                </div>

                                <button
                                    onClick={handleDonate}
                                    disabled={isDonating}
                                    className="rounded-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-semibold py-3.5 px-7 transition-all shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] flex items-center justify-center gap-2.5 w-full sm:w-auto mx-auto lg:mx-0 active:scale-[0.98] disabled:opacity-60 text-sm tabular-nums"
                                >
                                    {isDonating ? (
                                        <><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Processing...</>
                                    ) : (
                                        <><Coffee className="w-4 h-4" aria-hidden="true" /> Donate ₹{customAmount || donateAmount}</>
                                    )}
                                </button>

                                {donateError && (
                                    <p role="alert" className="mt-3 text-xs sm:text-sm font-medium text-[#FF6B4A]">
                                        {donateError}
                                    </p>
                                )}
                            </>
                        )}
                    </div>

                    {/* Right side — Stats Grid */}
                    <div className="flex-shrink-0 relative z-10 grid grid-cols-2 gap-3.5 w-full lg:w-auto">
                        <div className="bg-[#15151A]/90 border border-white/10 rounded-[20px] p-5 text-center min-w-[130px]">
                            <Sparkles className="w-5 h-5 text-[#FFB340] mx-auto mb-2" aria-hidden="true" />
                            <p className="text-2xl font-semibold text-white">Free</p>
                            <p className="text-[11px] text-[#98989F] font-medium mt-1">For Students</p>
                        </div>
                        <div className="bg-[#15151A]/90 border border-white/10 rounded-[20px] p-5 text-center min-w-[130px]">
                            <Shield className="w-5 h-5 text-[#30D158] mx-auto mb-2" aria-hidden="true" />
                            <p className="text-2xl font-semibold text-white tabular-nums">100%</p>
                            <p className="text-[11px] text-[#98989F] font-medium mt-1">Secure</p>
                        </div>
                        <div className="bg-[#15151A]/90 border border-white/10 rounded-[20px] p-5 text-center min-w-[130px]">
                            <Heart className="w-5 h-5 text-[#FF375F] mx-auto mb-2" aria-hidden="true" />
                            <p className="text-2xl font-semibold text-white">No Ads</p>
                            <p className="text-[11px] text-[#98989F] font-medium mt-1">Zero Spam</p>
                        </div>
                        <div className="bg-[#15151A]/90 border border-white/10 rounded-[20px] p-5 text-center min-w-[130px]">
                            <IndianRupee className="w-5 h-5 text-[#FF9F0A] mx-auto mb-2" aria-hidden="true" />
                            <p className="text-2xl font-semibold text-white tabular-nums">₹0</p>
                            <p className="text-[11px] text-[#98989F] font-medium mt-1">Brokerage</p>
                        </div>
                    </div>
                </div>

                {/* Resources Grid (rounded-[20px] cards) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
                    <div className="bg-[var(--bg-surface)] p-7 sm:p-8 rounded-[20px] shadow-[var(--shadow-bento)] border border-[var(--border-subtle)] hover:border-[rgba(255,159,10,0.34)] transition-all">
                        <div className="w-11 h-11 bg-[#FF9F0A]/10 border border-[#FF9F0A]/20 text-[#FF9F0A] rounded-xl flex items-center justify-center mb-5">
                            <BookOpen className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <h3 className="text-xl font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-2">
                            Student Guide
                        </h3>
                        <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-6">
                            Master the art of finding PGs near you. Learn how to spot scams, negotiate rent, and find the best locations.
                        </p>
                        <Link
                            href="/help/student-guide"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[#FF9F0A]/50 transition-colors"
                        >
                            <span>Read Guide</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#FF9F0A]" aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="bg-[var(--bg-surface)] p-7 sm:p-8 rounded-[20px] shadow-[var(--shadow-bento)] border border-[var(--border-subtle)] hover:border-[rgba(255,159,10,0.34)] transition-all">
                        <div className="w-11 h-11 bg-[#FF6B4A]/10 border border-[#FF6B4A]/20 text-[#FF6B4A] rounded-xl flex items-center justify-center mb-5">
                            <FileText className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <h3 className="text-xl font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-2">
                            Owner Handbook
                        </h3>
                        <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-6">
                            Everything you need to know about managing your property, from taking great photos to managing tenants.
                        </p>
                        <Link
                            href="/help/owner-handbook"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[#FF9F0A]/50 transition-colors"
                        >
                            <span>Read Handbook</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#FF9F0A]" aria-hidden="true" />
                        </Link>
                    </div>
                </div>

                {/* ====== SECTION 2: FAQ (Interactive Search, Pills & Accordion) ====== */}
                <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] flex items-center gap-2.5">
                            <FileQuestion className="w-6 h-6 text-[#FF9F0A]" aria-hidden="true" />
                            <span>Frequently Asked Questions</span>
                        </h2>

                        {/* Topic Pills */}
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
                                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                                            active
                                                ? 'bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F]'
                                                : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                        }`}
                                    >
                                        {topic}
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="relative mb-5">
                        <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
                        <input
                            type="text"
                            value={faqSearch}
                            onChange={(e) => setFaqSearch(e.target.value)}
                            placeholder="Search help topics, listings, verification..."
                            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-11 pr-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#FF9F0A] shadow-[var(--shadow-bento)] transition-colors"
                        />
                    </div>

                    <div className="space-y-3">
                        {filteredFaqs.length === 0 ? (
                            <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
                                <p className="text-sm font-medium text-[var(--text-secondary)]">
                                    No matching questions found. Try clearing your search or checking another tab.
                                </p>
                            </div>
                        ) : (
                            filteredFaqs.map((faq, idx) => {
                                const isOpen = openFaq === idx
                                return (
                                    <div
                                        key={faq.q}
                                        className={`bg-[var(--bg-surface)] border rounded-[20px] overflow-hidden transition-all duration-300 shadow-[var(--shadow-bento)] ${
                                            isOpen
                                                ? 'border-[#FF9F0A]/40'
                                                : 'border-[var(--border-subtle)] hover:border-[rgba(255,159,10,0.3)]'
                                        }`}
                                    >
                                        <button
                                            onClick={() => setOpenFaq(isOpen ? null : idx)}
                                            aria-expanded={isOpen}
                                            className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
                                        >
                                            <span className="font-semibold text-[var(--text-primary)] text-base sm:text-lg pr-4 tracking-[-0.01em]">
                                                {faq.q}
                                            </span>
                                            <div
                                                className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                                                    isOpen
                                                        ? 'bg-[#FF9F0A]/15 text-[#FF9F0A]'
                                                        : 'bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                                                }`}
                                            >
                                                {isOpen ? (
                                                    <Minus className="w-4 h-4" aria-hidden="true" />
                                                ) : (
                                                    <Plus className="w-4 h-4" aria-hidden="true" />
                                                )}
                                            </div>
                                        </button>
                                        <div
                                            className={`px-6 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed overflow-hidden transition-all duration-300 ${
                                                isOpen ? 'max-h-48 pb-6 opacity-100' : 'max-h-0 pb-0 opacity-0'
                                            }`}
                                        >
                                            <p className="border-t border-[var(--border-subtle)] pt-4">{faq.a}</p>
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
