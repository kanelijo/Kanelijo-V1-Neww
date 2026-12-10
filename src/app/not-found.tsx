import { Home, ArrowLeft } from 'lucide-react'
import { PillLink } from '@/components/ui/PillButton'

export default function NotFound() {
    return (
        <div className="min-h-[75vh] bg-[var(--bg-canvas)] flex items-center justify-center px-4 py-16 text-[var(--text-primary)] relative overflow-hidden">
            {/* Warm Mango ambient radial aura */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-8 left-1/2 h-[280px] w-[580px] -translate-x-1/2 rounded-full opacity-20 blur-[100px]"
                style={{
                    background:
                        'radial-gradient(circle, rgba(255,159,10,0.4) 0%, rgba(255,55,95,0.22) 60%, transparent 100%)',
                }}
            />

            <div className="relative z-10 max-w-md w-full text-center space-y-6 bg-[var(--bg-surface)] p-8 sm:p-12 rounded-[24px] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                <div className="w-16 h-16 rounded-2xl bg-[#FF9F0A]/10 border border-[#FF9F0A]/25 flex items-center justify-center mx-auto text-2xl font-semibold tabular-nums">
                    <span className="mango-text-gradient">404</span>
                </div>

                <div className="space-y-2">
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                        Page Not Found
                    </h1>
                    <p className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed">
                        The article, room, or page you were looking for doesn&apos;t exist or may have been moved.
                    </p>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <PillLink href="/" variant="primary" size="md" className="w-full sm:w-auto">
                        <Home className="w-4 h-4" aria-hidden="true" />
                        <span>Go Home</span>
                    </PillLink>
                    <PillLink href="/blog" variant="outline" size="md" className="w-full sm:w-auto">
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                        <span>All Articles</span>
                    </PillLink>
                </div>
            </div>
        </div>
    )
}
