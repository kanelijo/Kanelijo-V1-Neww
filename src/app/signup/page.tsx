import { Suspense } from 'react'
import Link from 'next/link'
import { Check } from 'lucide-react'
import BackButton from '@/components/ui/BackButton'
import { KanelijoLogo } from '@/components/ui/KanelijoLogo'
import ThemeToggle from '@/components/layout/ThemeToggle'
import SignupForm from './SignupForm'

export default function Signup() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] flex flex-col justify-center px-4 sm:px-6 lg:px-8 pt-4 pb-8 sm:py-8 relative overflow-hidden">
            {/* Subtle Mango ambient radial glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[420px] w-[720px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,159,10,0.14),rgba(255,107,74,0.06)_50%,transparent_75%)] blur-2xl"
            />

            <div className="max-w-5xl w-full mx-auto relative z-10">
                {/* Compact top bar with Back button + Mobile Brand + ThemeToggle */}
                <div className="flex items-center justify-between mb-4 sm:mb-6">
                    <BackButton className="static" />
                    <Link href="/" className="lg:hidden" aria-label="Kanelijo home">
                        <KanelijoLogo size="md" />
                    </Link>
                    <ThemeToggle variant="compact" />
                </div>

                <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                    {/* Left editorial branding (desktop) */}
                    <div className="hidden lg:flex lg:col-span-5 flex-col gap-5 pr-4">
                        <Link href="/" className="w-fit" aria-label="Kanelijo home">
                            <KanelijoLogo size="md" />
                        </Link>
                        <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#FF9F0A]">
                            Zero Brokerage Platform
                        </p>
                        <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] leading-[1.08]">
                            Find verified rooms &amp; PGs,{' '}
                            <span className="mango-text-gradient">
                                directly from owners.
                            </span>
                        </h1>
                        <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                            No middleman charges. Verified phone numbers. Clean and transparent listings for students and property owners across India.
                        </p>
                        <div className="space-y-3 pt-2 text-xs font-medium text-[var(--text-primary)]">
                            <div className="flex items-center gap-2.5">
                                <span className="w-6 h-6 rounded-full bg-[#FF9F0A]/12 text-[#FF9F0A] flex items-center justify-center shrink-0">
                                    <Check className="w-3.5 h-3.5" />
                                </span>
                                Save rooms, compare PGs &amp; contact owners directly
                            </div>
                            <div className="flex items-center gap-2.5">
                                <span className="w-6 h-6 rounded-full bg-[#FF9F0A]/12 text-[#FF9F0A] flex items-center justify-center shrink-0">
                                    <Check className="w-3.5 h-3.5" />
                                </span>
                                List rooms, libraries, coaching or properties for free
                            </div>
                            <div className="flex items-center gap-2.5">
                                <span className="w-6 h-6 rounded-full bg-[#FF9F0A]/12 text-[#FF9F0A] flex items-center justify-center shrink-0">
                                    <Check className="w-3.5 h-3.5" />
                                </span>
                                Earn UPI payouts with the Kanelijo Referral Program
                            </div>
                        </div>
                    </div>

                    {/* Right form card */}
                    <div className="lg:col-span-7 w-full max-w-lg mx-auto lg:ml-auto">
                        <Suspense
                            fallback={
                                <div className="bg-[var(--bg-surface)] p-8 rounded-[24px] border border-[var(--border-subtle)] shadow-[var(--shadow-glass)] space-y-4 animate-pulse">
                                    <div className="h-7 w-44 bg-[var(--border-strong)] rounded-lg mx-auto" />
                                    <div className="h-11 bg-[var(--border-subtle)] rounded-lg" />
                                    <div className="h-11 bg-[var(--border-subtle)] rounded-lg" />
                                    <div className="h-11 bg-[var(--border-strong)] rounded-full" />
                                </div>
                            }
                        >
                            <SignupForm />
                        </Suspense>
                    </div>
                </div>
            </div>
        </div>
    )
}
