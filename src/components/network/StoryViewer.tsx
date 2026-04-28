'use client'

import { useState, useEffect, useCallback } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'

interface StoryViewerProps {
    stories: any[]
    user: any
    onClose: () => void
    currentUserId?: string
}

export default function StoryViewer({ stories, user, onClose, currentUserId }: StoryViewerProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [progress, setProgress] = useState(0)
    const [isPaused, setIsPaused] = useState(false)
    const [touchStart, setTouchStart] = useState<number | null>(null)
    const [touchEnd, setTouchEnd] = useState<number | null>(null)

    const story = stories[currentIndex]
    const DURATION = 5000

    const goNext = useCallback(() => {
        if (currentIndex < stories.length - 1) {
            setCurrentIndex(prev => prev + 1)
            setProgress(0)
        } else { onClose() }
    }, [currentIndex, stories.length, onClose])

    const goPrev = useCallback(() => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1)
            setProgress(0)
        }
    }, [currentIndex])

    useEffect(() => {
        if (isPaused) return
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) { goNext(); return 0 }
                return prev + (100 / (DURATION / 50))
            })
        }, 50)
        return () => clearInterval(interval)
    }, [currentIndex, goNext, isPaused])

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') goNext()
            if (e.key === 'ArrowLeft') goPrev()
            if (e.key === 'Escape') onClose()
        }
        document.addEventListener('keydown', handler)
        document.body.style.overflow = 'hidden'
        return () => { document.removeEventListener('keydown', handler); document.body.style.overflow = '' }
    }, [goNext, goPrev, onClose])

    if (!story) return null

    const timeAgo = getTimeAgo(story.created_at)

    const minSwipeDistance = 50
    const onTouchStart = (e: React.TouchEvent) => {
        setTouchEnd(null)
        setTouchStart(e.targetTouches[0].clientX)
        setIsPaused(true)
    }
    const onTouchMove = (e: React.TouchEvent) => setTouchEnd(e.targetTouches[0].clientX)
    const onTouchEndHandler = () => {
        setIsPaused(false)
        if (!touchStart || !touchEnd) return
        const distance = touchStart - touchEnd
        if (distance > minSwipeDistance) goNext()
        if (distance < -minSwipeDistance) goPrev()
    }

    return (
        <div 
            className="fixed inset-0 z-[200] bg-black flex items-center justify-center touch-none"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEndHandler}
        >
            {/* Progress bars */}
            <div className="absolute top-0 left-0 right-0 z-10 flex gap-1 p-2 pt-[env(safe-area-inset-top,8px)]">
                {stories.map((_, i) => (
                    <div key={i} className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden">
                        <div className="h-full bg-white rounded-full transition-all" style={{ width: i < currentIndex ? '100%' : i === currentIndex ? `${progress}%` : '0%' }} />
                    </div>
                ))}
            </div>

            {/* Header */}
            <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 pt-6">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-700 overflow-hidden">
                        {user?.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center text-xs font-black text-gray-400">{user?.full_name?.charAt(0)}</div>}
                    </div>
                    <div>
                        <p className="text-white text-sm font-bold">{user?.full_name}</p>
                        <p className="text-white/60 text-xs">{timeAgo}</p>
                    </div>
                </div>
                <button onClick={onClose} className="p-2 text-white/80 hover:text-white"><X className="w-6 h-6" /></button>
            </div>

            {/* Image */}
            <img src={story.image_url} alt="" className="max-w-full max-h-full object-contain" />

            {/* Caption */}
            {story.caption && (
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                    <p className="text-white text-sm font-medium">{story.caption}</p>
                </div>
            )}

            {/* Tap zones */}
            <div 
                className="absolute inset-0 flex z-[5]"
                onPointerDown={() => setIsPaused(true)}
                onPointerUp={() => setIsPaused(false)}
                onPointerLeave={() => setIsPaused(false)}
            >
                <div className="w-1/3 h-full cursor-pointer" onClick={(e) => { e.stopPropagation(); goPrev() }} />
                <div className="w-1/3 h-full" />
                <div className="w-1/3 h-full cursor-pointer" onClick={(e) => { e.stopPropagation(); goNext() }} />
            </div>
        </div>
    )
}

function getTimeAgo(date: string): string {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
    if (seconds < 60) return 'now'
    const m = Math.floor(seconds / 60)
    if (m < 60) return `${m}m ago`
    const h = Math.floor(m / 60)
    return `${h}h ago`
}
