'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle2, ArrowRight, LayoutDashboard, Loader2, Home, Building2, Clock } from 'lucide-react'
import { KanelijoLogo } from '@/components/ui/KanelijoLogo'

interface CelebrationScreenProps {
    listingId: string
    listingType: 'room' | 'library'
    title: string
    status?: 'live' | 'pending'
}

export default function CelebrationScreen({
    listingId,
    listingType,
    title,
    status = 'live',
}: CelebrationScreenProps) {
    const router = useRouter()
    const [showContent, setShowContent] = useState(false)
    const [navigatingTo, setNavigatingTo] = useState<'listing' | 'dashboard' | null>(null)

    const viewUrl = listingType === 'room' ? `/rooms/${listingId}` : `/libraries/${listingId}`
    const isPending = status === 'pending'

    useEffect(() => {
        // Delay to let confetti start first
        const timer = setTimeout(() => setShowContent(true), 300)
        // Prefetch both destination routes immediately so button clicks feel instant
        router.prefetch(viewUrl)
        router.prefetch('/dashboard')
        return () => clearTimeout(timer)
    }, [router, viewUrl])

    // Generate confetti particles (untouched crackers spreading effect)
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

    const handleNavigate = (target: 'listing' | 'dashboard', href: string, e: React.MouseEvent) => {
        if (navigatingTo) {
            e.preventDefault()
            return
        }
        e.preventDefault()
        setNavigatingTo(target)
        router.push(href)
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B0B0F]/75 backdrop-blur-md p-4">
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

            {/* Redesigned Minimalist Card */}
            <div
                className={`relative w-full max-w-[420px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[0_28px_80px_-20px_rgba(0,0,0,0.55)] overflow-hidden transition-all duration-500 ease-out ${
                    showContent ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-3'
                }`}
            >
                {/* Thin subtle top sheen */}
                <div className="h-1 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F]" />

                <div className="p-6 sm:p-8 text-center">
                    {/* Crisp status icon */}
                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#30D158]/12 border border-[#30D158]/25">
                        <CheckCircle2 className="h-7 w-7 text-[#30D158]" aria-hidden="true" />
                    </div>

                    {/* Status Pill */}
                    <div
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider mb-3 border ${
                            isPending
                                ? 'bg-[#FFB340]/12 border-[#FFB340]/25 text-[#FF9F0A]'
                                : 'bg-[#30D158]/12 border-[#30D158]/25 text-[#30D158]'
                        }`}
                    >
                        {isPending ? (
                            <>
                                <Clock className="h-3 w-3" aria-hidden="true" />
                                <span>Submitted for Review</span>
                            </>
                        ) : (
                            <>
                                <span className="h-1.5 w-1.5 rounded-full bg-[#30D158]" />
                                <span>Published Live</span>
                            </>
                        )}
                    </div>

                    {/* Heading */}
                    <h1 className="text-2xl sm:text-[26px] font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                        Congratulations!
                    </h1>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                        {isPending
                            ? 'Your listing is in queue and will go live right after verification.'
                            : 'Your listing is live and visible to students searching nearby.'}
                    </p>

                    {/* Compact Listing Preview */}
                    <div className="mt-5 flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-3 text-left">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF9F0A]/12 text-[#FF9F0A]">
                            {listingType === 'room' ? (
                                <Home className="h-4 w-4" aria-hidden="true" />
                            ) : (
                                <Building2 className="h-4 w-4" aria-hidden="true" />
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                {listingType === 'room' ? 'Room Listing' : 'Library Listing'}
                            </p>
                            <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                                {title || 'Your Listing'}
                            </p>
                        </div>
                    </div>

                    {/* Instant-Feedback Action Buttons */}
                    <div className="mt-6 flex flex-col gap-2.5">
                        <Link
                            href={viewUrl}
                            prefetch={true}
                            onClick={(e) => handleNavigate('listing', viewUrl, e)}
                            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] hover:opacity-90 text-sm font-semibold tracking-[-0.01em] transition-all active:scale-[0.98]"
                        >
                            {navigatingTo === 'listing' ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                    <span>Opening Listing...</span>
                                </>
                            ) : (
                                <>
                                    <span>View Your Listing</span>
                                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </>
                            )}
                        </Link>

                        <Link
                            href="/dashboard"
                            prefetch={true}
                            onClick={(e) => handleNavigate('dashboard', '/dashboard', e)}
                            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] transition-all active:scale-[0.98]"
                        >
                            {navigatingTo === 'dashboard' ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                    <span>Opening Dashboard...</span>
                                </>
                            ) : (
                                <>
                                    <LayoutDashboard className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
                                    <span>Go to Dashboard</span>
                                </>
                            )}
                        </Link>
                    </div>

                    {/* Subtle Footer Brand */}
                    <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-center gap-2 text-[11px] text-[var(--text-secondary)]">
                        <span>Listed on</span>
                        <KanelijoLogo size="sm" />
                    </div>
                </div>
            </div>

            {/* Keyframe animations (untouched) */}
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
