'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PartyPopper, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react'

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
        color: ['#E83A30', '#F0994E', '#FFD700', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'][Math.floor(Math.random() * 7)],
        rotation: Math.random() * 360,
        type: Math.random() > 0.5 ? 'circle' : 'rect',
    }))

    const ribbonPieces = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2,
        duration: 3 + Math.random() * 4,
        color: ['#E83A30', '#F0994E', '#FFD700'][Math.floor(Math.random() * 3)],
        width: 8 + Math.random() * 15,
    }))

    const viewUrl = listingType === 'room' ? `/rooms/${listingId}` : `/libraries/${listingId}`

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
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
                className={`relative bg-white rounded-3xl shadow-2xl max-w-md w-full mx-4 overflow-hidden transition-all duration-700 ${showContent ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
                    }`}
            >
                {/* Top gradient bar */}
                <div className="h-2 bg-gradient-to-r from-[#E83A30] via-[#F0994E] to-[#FFD700]" />

                <div className="p-8 text-center">
                    {/* Animated icon */}
                    <div className="relative inline-flex items-center justify-center mb-6">
                        <div className="absolute w-24 h-24 bg-[#E83A30]/10 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
                        <div className="absolute w-20 h-20 bg-[#E83A30]/20 rounded-full animate-pulse" />
                        <div className="relative w-16 h-16 bg-gradient-to-br from-[#E83A30] to-[#F0994E] rounded-full flex items-center justify-center shadow-lg shadow-red-600/30">
                            <PartyPopper className="w-8 h-8 text-white" />
                        </div>
                    </div>

                    {/* Success badge */}
                    <div className="inline-flex items-center gap-1.5 bg-green-50 border border-green-200 text-green-700 px-3 py-1 rounded-full text-xs font-bold mb-4">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Successfully Published
                    </div>

                    {/* Title */}
                    <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">
                        Congratulations! 🎉
                    </h1>
                    <p className="text-gray-500 font-medium mb-6">
                        Your {listingType === 'room' ? 'room' : 'library'} <span className="font-bold text-gray-900">"{title}"</span> is now live on Kanelijo!
                    </p>

                    {/* Stats */}
                    <div className="bg-gray-50 rounded-2xl p-4 mb-6 border border-gray-100">
                        <div className="flex items-center justify-center gap-2 text-sm">
                            <Sparkles className="w-4 h-4 text-[#F0994E]" />
                            <span className="font-bold text-gray-700">
                                Students near you will be notified instantly
                            </span>
                        </div>
                    </div>

                    {/* CTA buttons */}
                    <div className="flex flex-col gap-3">
                        <Link
                            href={viewUrl}
                            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-xl shadow-lg shadow-red-600/20 transition-all active:scale-95 text-sm"
                        >
                            View Your Listing <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                            href="/dashboard"
                            className="w-full px-6 py-3 text-sm font-bold text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl transition-colors"
                        >
                            Go to Dashboard
                        </Link>
                    </div>

                    {/* Kanelijo branding */}
                    <div className="mt-6 pt-4 border-t border-gray-100">
                        <p className="text-xs text-gray-400 font-medium">
                            Powered by <span className="font-black"><span className="text-gray-900">Kane</span><span className="text-[#E83A30]">lijo</span></span>
                        </p>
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
