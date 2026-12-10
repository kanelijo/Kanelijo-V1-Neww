import { Home, ArrowLeft } from 'lucide-react'
import { PillLink } from '@/components/ui/PillButton'

export default function NotFound() {
    return (
        <div className="min-h-[75vh] bg-[var(--bg-canvas)] flex items-center justify-center px-4 py-16 text-[var(--text-primary)]">
            <div className="max-w-md w-full text-center space-y-5 bg-[var(--bg-surface)] p-8 sm:p-10 rounded-2xl border border-[var(--border-subtle)]">
                <div className="w-14 h-14 rounded-xl bg-[#FAF0E9] dark:bg-[#231B16] text-[#B24B2B] dark:text-[#E07A5B] flex items-center justify-center mx-auto text-xl font-semibold tabular-nums">
                    404
                </div>

                <div className="space-y-1.5">
                    <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
                        Page not found
                    </h1>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
                        The page or listing you&apos;re looking for doesn&apos;t exist or may have moved.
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
