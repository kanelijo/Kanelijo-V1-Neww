import { HardHat } from 'lucide-react'
import { PillLink } from '@/components/ui/PillButton'

export default function ComingSoonPage() {
    return (
        <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-[80vh] py-16 px-4 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Warm Mango ambient radial aura */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-10 left-1/2 h-[320px] w-[680px] -translate-x-1/2 rounded-full opacity-25 blur-[110px] dark:opacity-20"
                style={{
                    background:
                        'radial-gradient(circle, rgba(255,159,10,0.4) 0%, rgba(255,107,74,0.24) 55%, transparent 100%)',
                }}
            />

            <div className="relative z-10 bg-[var(--bg-surface)] p-8 sm:p-14 rounded-[24px] shadow-[var(--shadow-bento)] border border-[var(--border-subtle)] text-center max-w-2xl w-full">
                <div className="w-16 h-16 bg-[#FF9F0A]/10 border border-[#FF9F0A]/25 text-[#FF9F0A] rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <HardHat className="w-8 h-8" aria-hidden="true" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FF9F0A] mb-2">
                    In Development
                </p>
                <h1 className="text-3xl sm:text-5xl font-semibold text-[var(--text-primary)] mb-4 tracking-[-0.035em]">
                    Coming <span className="mango-text-gradient">Soon!</span>
                </h1>
                <p className="text-base sm:text-lg text-[var(--text-secondary)] mb-9 leading-relaxed">
                    We are working hard in the background to bring you this feature. Check back in a few days to see what we&apos;ve built!
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <PillLink href="/rooms" variant="mango" size="lg" className="w-full sm:w-auto">
                        Explore Rooms
                    </PillLink>
                    <PillLink href="/" variant="outline" size="lg" className="w-full sm:w-auto">
                        Back to Home
                    </PillLink>
                </div>
            </div>
        </div>
    )
}
