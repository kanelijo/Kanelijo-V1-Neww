import { HardHat } from 'lucide-react'
import { PillLink } from '@/components/ui/PillButton'

export default function ComingSoonPage() {
    return (
        <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-[80vh] py-16 px-4 flex flex-col items-center justify-center">
            <div className="bg-[var(--bg-surface)] p-8 sm:p-12 rounded-2xl border border-[var(--border-subtle)] text-center max-w-lg w-full">
                <div className="w-12 h-12 bg-[#FBF6EA] dark:bg-[#272115] text-[#9A6B16] dark:text-[#DEC07D] rounded-xl flex items-center justify-center mx-auto mb-5">
                    <HardHat className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                    In Progress
                </p>
                <h1 className="text-3xl font-semibold text-[var(--text-primary)] mb-3 tracking-[-0.03em]">
                    Coming soon
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-secondary)] mb-7 leading-relaxed">
                    We&apos;re building this section now. Check back soon or browse verified rooms in the meantime.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <PillLink href="/rooms" variant="primary" size="md" className="w-full sm:w-auto">
                        Explore Rooms
                    </PillLink>
                    <PillLink href="/" variant="outline" size="md" className="w-full sm:w-auto">
                        Back to Home
                    </PillLink>
                </div>
            </div>
        </div>
    )
}
