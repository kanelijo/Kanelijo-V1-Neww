'use client'

import { useEffect, useState, useRef } from 'react'

interface Props {
    slug: string
}

export default function BlogViewTracker({ slug }: Props) {
    const [progress, setProgress] = useState(0)
    const viewLoggedRef = useRef(false)
    const startTimeRef = useRef(Date.now())
    const maxScrollRef = useRef(0)

    useEffect(() => {
        // 1. Log view once per post per session
        const sessionKey = `kanelijo_blog_view_${slug}`
        const alreadyLogged = typeof window !== 'undefined' && sessionStorage.getItem(sessionKey)

        if (!alreadyLogged && !viewLoggedRef.current) {
            viewLoggedRef.current = true
            sessionStorage.setItem(sessionKey, 'true')

            // Generate or fetch anonymous session identifier
            let sessionId = localStorage.getItem('kanelijo_anon_sid')
            if (!sessionId) {
                sessionId = 'knl_' + Math.random().toString(36).substring(2, 12) + '_' + Date.now().toString(36)
                localStorage.setItem('kanelijo_anon_sid', sessionId)
            }

            fetch('/api/blog/view', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    slug,
                    sessionId,
                    referrer: document.referrer || '',
                }),
            }).catch(() => null)
        }

        // 2. Scroll depth & reading progress calculation
        const handleScroll = () => {
            const docElement = document.documentElement
            const docBody = document.body
            const scrollTop = docElement.scrollTop || docBody.scrollTop
            const scrollHeight = (docElement.scrollHeight || docBody.scrollHeight) - docElement.clientHeight

            if (scrollHeight > 0) {
                const currentProgress = Math.min(100, Math.max(0, Math.round((scrollTop / scrollHeight) * 100)))
                setProgress(currentProgress)
                if (currentProgress > maxScrollRef.current) {
                    maxScrollRef.current = currentProgress
                }
            }
        }

        window.addEventListener('scroll', handleScroll, { passive: true })

        // 3. Send final reading metrics on exit
        const sendMetrics = () => {
            const timeSpentSeconds = Math.round((Date.now() - startTimeRef.current) / 1000)
            if (timeSpentSeconds > 5 && maxScrollRef.current > 20) {
                const sessionId = localStorage.getItem('kanelijo_anon_sid') || ''
                const payload = JSON.stringify({
                    slug,
                    sessionId,
                    scrollDepth: maxScrollRef.current,
                    timeSpentSeconds,
                })
                if (navigator.sendBeacon) {
                    navigator.sendBeacon('/api/blog/view', payload)
                }
            }
        }

        window.addEventListener('beforeunload', sendMetrics)

        return () => {
            window.removeEventListener('scroll', handleScroll)
            window.removeEventListener('beforeunload', sendMetrics)
            sendMetrics()
        }
    }, [slug])

    return (
        <div 
            className="fixed top-0 left-0 h-1 bg-gradient-to-r from-[#E83A30] via-[#F07A38] to-[#F0994E] z-50 transition-all duration-150 ease-out"
            style={{ width: `${progress}%` }}
        />
    )
}
