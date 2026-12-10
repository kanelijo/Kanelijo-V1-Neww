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
    const confettiPieces = Array.from({ length: 60 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 3,
        duration: 2 + Math.random() * 3,
        size: 6 + Math.random() * 10,
        color: ['#FF9F0A', '#FFB340', '#FF6B4A', '#FF375F', '#AF52DE', '#30D158', '#0A84FF'][Math.floor(Math.random() * 7)],
        rotation: Math.random() * 360,
        type: Math.random() > 0.5 ? 'circle' : 'rect',
    }))

    const ribbonPieces = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2,
        duration: 3 + Math.random() * 4,
        color: ['#FF9F0A', '#FF6B4A', '#FF375F'][Math.floor(Math.random() * 3)],
        width: 8 + Math.random() * 15,
    }))

    const viewUrl = listingType === 'room' ? `/rooms/${listingId}` : `/libraries/${listingId}`

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B0B0F]/70 backdrop-blur-md">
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
                className={`relative bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[24px] shadow-[var(--shadow-glass)] max-w-md w-full mx-4 overflow-hidden transition-all duration-700 ${showContent ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
                    }`}
            >
                {/* Top gradient bar */}
                <div className="h-1.5 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F]" />

                <div className="p-8 text-center">
                    {/* Animated icon */}
                    <div className="relative inline-flex items-center justify-center mb-6">
                        <div className="absolute w-24 h-24 bg-[#FF9F0A]/12 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
                        <div className="absolute w-20 h-20 bg-[#FF6B4A]/20 rounded-full animate-pulse" />
                        <div className="relative w-16 h-16 bg-gradient-to-br from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] rounded-full flex items-center justify-center shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)]">
                            <PartyPopper className="w-8 h-8 text-white" />
                        </div>
                    </div>

                    {/* Success badge */}
                    <div className="inline-flex items-center gap-1.5 bg-[#30D158]/12 border border-[#30D158]/25 text-[#30D158] px-3 py-1 rounded-full text-xs font-semibold mb-4">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Successfully Published
                    </div>

                    {/* Title */}
                    <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-2">
                        Congratulations!
                    </h1>
                    <p className="text-[var(--text-secondary)] text-sm mb-6 leading-relaxed">
                        Your {listingType === 'room' ? 'room' : 'library'}{' '}
                        <span className="font-semibold text-[var(--text-primary)]">&ldquo;{title}&rdquo;</span> is now live on Kanelijo!
                    </p>

                    {/* Stats */}
                    <div className="bg-[var(--bg-canvas)] rounded-xl p-4 mb-6 border border-[var(--border-subtle)]">
                        <div className="flex items-center justify-center gap-2 text-xs sm:text-sm">
                            <Sparkles className="w-4 h-4 text-[#FF9F0A] shrink-0" />
                            <span className="font-medium text-[var(--text-primary)]">
                                Students near you will be notified instantly
                            </span>
                        </div>
                    </div>

                    {/* CTA buttons */}
                    <div className="flex flex-col gap-3">
                        <Link
                            href={viewUrl}
                            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-medium tracking-[-0.01em] rounded-full shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] transition-all active:scale-95 text-sm"
                        >
                            View Your Listing <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                            href="/dashboard"
                            className="w-full px-6 py-3 text-sm font-medium text-[var(--text-primary)] bg-[var(--bg-canvas)] hover:bg-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-full transition-colors"
                        >
                            Go to Dashboard
                        </Link>
                    </div>

                    {/* Kanelijo branding */}
                    <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-center gap-2 text-xs text-[var(--text-secondary)]">
                        <span>Powered by</span>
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
