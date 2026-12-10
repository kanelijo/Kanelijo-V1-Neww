/*
 * From Uiverse.io by Praashoo7 - https://uiverse.io/Praashoo7/fat-horse-65
 * MIT License, Copyright (c) Praashoo7 (Prashant)
 */
import { Home, ArrowLeft } from 'lucide-react'
import { PillLink } from '@/components/ui/PillButton'
import RetroTv404 from '@/components/ui/RetroTv404'

export default function NotFound() {
    return (
        <div className="min-h-[80vh] bg-[var(--bg-canvas)] flex flex-col items-center justify-center px-4 py-12 text-[var(--text-primary)] relative overflow-hidden">
            {/* Uiverse Retro TV 404 Illustration */}
            <div className="flex items-center justify-center scale-[0.72] sm:scale-95 md:scale-100 origin-center -my-14 sm:-my-6">
                <RetroTv404 />
            </div>

            <div className="relative z-10 max-w-md w-full text-center space-y-5 mt-2">
                <div className="space-y-2">
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                        Page Not Found
                    </h1>
                    <p className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed">
                        The article, room, or page you were looking for doesn&apos;t exist or may have been moved.
                    </p>
                </div>

                <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-3">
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
