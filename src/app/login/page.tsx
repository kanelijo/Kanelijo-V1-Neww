import { Suspense } from 'react'
import Link from 'next/link'
import { Check } from 'lucide-react'
import BackButton from '@/components/ui/BackButton'
import { KanelijoLogo } from '@/components/ui/KanelijoLogo'
import ThemeToggle from '@/components/layout/ThemeToggle'
import LoginForm from './LoginForm'

export default function Login() {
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

                <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                    {/* Left editorial branding (desktop) */}
                    <div className="hidden lg:flex flex-col gap-5 pr-6">
                        <Link href="/" className="w-fit" aria-label="Kanelijo home">
                            <KanelijoLogo size="md" />
                        </Link>
                        <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#FF9F0A]">
                            Zero Brokerage · Direct Owner Contact
                        </p>
                        <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] leading-[1.08]">
                            Welcome back to your{' '}
                            <span className="mango-text-gradient">
                                student living
                            </span>{' '}
                            hub.
                        </h1>
                        <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                            Manage your room or property listings, track student inquiries, and access saved accommodations in seconds.
                        </p>
                        <div className="flex flex-wrap gap-2.5 pt-2 text-xs font-medium text-[var(--text-primary)]">
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-full shadow-xs">
                                <Check className="w-3.5 h-3.5 text-[#30D158]" /> 100% Free to List
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-full shadow-xs">
                                <Check className="w-3.5 h-3.5 text-[#30D158]" /> Verified Owners
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-full shadow-xs">
                                <Check className="w-3.5 h-3.5 text-[#30D158]" /> Instant Inquiries
                            </span>
                        </div>
                    </div>

                    {/* Right form card */}
                    <div className="w-full max-w-md mx-auto lg:ml-auto">
                        <Suspense
                            fallback={
                                <div className="bg-[var(--bg-surface)] p-8 rounded-[24px] border border-[var(--border-subtle)] shadow-[var(--shadow-glass)] space-y-4 animate-pulse">
                                    <div className="h-7 w-40 bg-[var(--border-strong)] rounded-lg mx-auto" />
                                    <div className="h-11 bg-[var(--border-subtle)] rounded-lg" />
                                    <div className="h-11 bg-[var(--border-subtle)] rounded-lg" />
                                    <div className="h-11 bg-[var(--border-strong)] rounded-full" />
                                </div>
                            }
                        >
                            <LoginForm />
                        </Suspense>
                    </div>
                </div>
            </div>
        </div>
    )
}
