import { Suspense } from 'react'
import Link from 'next/link'
import BackButton from '@/components/ui/BackButton'
import { KanelijoLogo } from '@/components/ui/KanelijoLogo'
import ThemeToggle from '@/components/layout/ThemeToggle'
import SignupForm from './SignupForm'

export default function Signup() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] flex flex-col justify-center px-4 py-8">
            <div className="max-w-md w-full mx-auto">
                <div className="flex items-center justify-between mb-6">
                    <BackButton className="static" />
                    <Link href="/" aria-label="Kanelijo home">
                        <KanelijoLogo size="md" />
                    </Link>
                    <ThemeToggle variant="compact" />
                </div>

                <Suspense
                    fallback={
                        <div className="bg-[var(--bg-surface)] p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] space-y-4 animate-pulse">
                            <div className="h-6 w-40 bg-[var(--border-strong)] rounded-lg mx-auto" />
                            <div className="h-11 bg-[var(--border-subtle)] rounded-xl" />
                            <div className="h-11 bg-[var(--border-subtle)] rounded-xl" />
                            <div className="h-11 bg-[var(--border-strong)] rounded-full" />
                        </div>
                    }
                >
                    <SignupForm />
                </Suspense>
            </div>
        </div>
    )
}
