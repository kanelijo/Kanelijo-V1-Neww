'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PartyPopper, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react'
import { KanelijoLogo } from '@/components/ui/KanelijoLogo'

interface CelebrationScreenProps {
    listingId: string
    listingType: 'room' | 'library'
    title: string
}

export default function CelebrationScreen({ listingId, listingType, title }: CelebrationScreenProps) {
    const [showContent, setShowContent] = useState(false)

    useEffect(() => {
        // Delay to let confetti start first
        const timer = setTimeout(() => setShowContent(true), 300)
        return () => clearTimeout(timer)
    }, [])

    // Generate confetti particles
    const confettiPieces = Array.from({ length: 48 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 3,
        duration: 2 + Math.random() * 3,
        size: 6 + Math.random() * 8,
        color: ['#B24B2B', '#D9822B', '#4B6B46', '#E07A5B', '#81A97B', '#C68B59'][Math.floor(Math.random() * 6)],
        rotation: Math.random() * 360,
        type: Math.random() > 0.5 ? 'circle' : 'rect',
    }))

    const ribbonPieces = Array.from({ length: 16 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2,
        duration: 3 + Math.random() * 4,
        color: ['#B24B2B', '#D9822B', '#4B6B46'][Math.floor(Math.random() * 3)],
        width: 8 + Math.random() * 12,
    }))

    const viewUrl = listingType === 'room' ? `/rooms/${listingId}` : `/libraries/${listingId}`

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#141413]/70 backdrop-blur-sm">
            {/* Confetti */}
            {confettiPieces.map((piece) => (
                <div
                    key={`confetti-${piece.id}`}
                    className="absolute pointer-events-none"
                    style={{
                        left: `${piece.left}%`,
                        top: '-5%',
                        width: piece.type === 'rect' ? `${piece.size}px` : `${piece.size}px`,
                        height: piece.type === 'rect' ? `${piece.size * 1.5}px` : `${piece.size}px`,
                        backgroundColor: piece.color,
                        borderRadius: piece.type === 'circle' ? '50%' : '2px',
                        transform: `rotate(${piece.rotation}deg)`,
                        animation: `confettiFall ${piece.duration}s ease-in ${piece.delay}s forwards`,
                        opacity: 0,
                    }}
                />
            ))}

            {/* Ribbons */}
            {ribbonPieces.map((ribbon) => (
                <div
                    key={`ribbon-${ribbon.id}`}
                    className="absolute pointer-events-none"
                    style={{
                        left: `${ribbon.left}%`,
                        top: '-10%',
                        width: `${ribbon.width}px`,
                        height: '60px',
                        background: `linear-gradient(180deg, ${ribbon.color}, transparent)`,
                        borderRadius: '4px',
                        animation: `ribbonFall ${ribbon.duration}s ease-in ${ribbon.delay}s forwards`,
                        opacity: 0,
                    }}
                />
            ))}

            {/* Main Card */}
            <div
                className={`relative bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-[var(--shadow-glass)] max-w-md w-full mx-4 overflow-hidden transition-all duration-500 ${showContent ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
                    }`}
            >
                <div className="h-1 bg-[#B24B2B]" />

                <div className="p-8 text-center">
                    {/* Calm icon */}
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#FAF0E9] dark:bg-[#231B16] border border-[#D99B84]/45 dark:border-[#B24B2B]/35 text-[#B24B2B] dark:text-[#E07A5B] mb-5">
                        <PartyPopper className="w-7 h-7" />
                    </div>

                    {/* Success badge */}
                    <div className="block mb-4">
                        <span className="inline-flex items-center gap-1.5 bg-[#EEF3ED] dark:bg-[#192018] border border-[#B5C8B2]/60 dark:border-[#4B6B46]/40 text-[#4B6B46] dark:text-[#81A97B] px-3 py-1 rounded-full text-xs font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Published
                        </span>
                    </div>

                    {/* Title */}
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-2">
                        Your listing is live
                    </h1>
                    <p className="text-[var(--text-secondary)] text-sm mb-6 leading-relaxed">
                        Your {listingType === 'room' ? 'room' : 'library'}{' '}
                        <span className="font-semibold text-[var(--text-primary)]">&ldquo;{title}&rdquo;</span> is now visible to students on Kanelijo.
                    </p>

                    {/* Notice */}
                    <div className="bg-[var(--bg-canvas)] rounded-xl p-3.5 mb-6 border border-[var(--border-subtle)]">
                        <div className="flex items-center justify-center gap-2 text-xs sm:text-sm">
                            <Sparkles className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B] shrink-0" />
                            <span className="font-medium text-[var(--text-primary)]">
                                Students searching nearby can view and contact you.
                            </span>
                        </div>
                    </div>

                    {/* CTA buttons */}
                    <div className="flex flex-col gap-2.5">
                        <Link
                            href={viewUrl}
                            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white font-medium tracking-[-0.01em] rounded-full transition-colors text-sm"
                        >
                            View Listing <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                            href="/dashboard"
                            className="w-full px-6 py-3 text-sm font-medium text-[var(--text-primary)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] border border-[var(--border-subtle)] rounded-full transition-colors"
                        >
                            Go to Dashboard
                        </Link>
                    </div>

                    {/* Kanelijo branding */}
                    <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-center gap-2 text-xs text-[var(--text-secondary)]">
                        <span>Listed on</span>
                        <KanelijoLogo size="sm" />
                    </div>
                </div>
            </div>

            {/* Keyframe animations */}
            <style jsx>{`
                @keyframes confettiFall {
                    0% {
                        transform: translateY(0) rotate(0deg) scale(1);
                        opacity: 1;
                    }
                    100% {
                        transform: translateY(100vh) rotate(720deg) scale(0.5);
                        opacity: 0;
                    }
                }
                @keyframes ribbonFall {
                    0% {
                        transform: translateY(0) rotate(0deg);
                        opacity: 0.9;
                    }
                    50% {
                        opacity: 0.7;
                    }
                    100% {
                        transform: translateY(110vh) rotate(15deg);
                        opacity: 0;
                    }
                }
            `}</style>
        </div>
    )
}
