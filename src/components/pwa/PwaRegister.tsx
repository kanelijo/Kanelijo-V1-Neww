'use client'

import { useEffect, useState } from 'react'

export default function PwaRegister() {
    const [installPrompt, setInstallPrompt] = useState<any>(null)
    const [isStandalone, setIsStandalone] = useState(false)

    useEffect(() => {
        // 1. Check if running as installed standalone PWA or WebView
        const checkStandalone = () => {
            const isPwa =
                window.matchMedia('(display-mode: standalone)').matches ||
                (window.navigator as any).standalone === true ||
                document.referrer.includes('android-app://')

            setIsStandalone(isPwa)
            if (isPwa) {
                document.documentElement.classList.add('is-standalone-pwa')
            }
        }
        checkStandalone()

        // 2. Register Service Worker in production / supported browsers
        if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
            window.addEventListener('load', () => {
                navigator.serviceWorker
                    .register('/sw.js')
                    .then((reg) => {
                        console.log('Kanelijo PWA ServiceWorker active:', reg.scope)
                    })
                    .catch((err) => {
                        console.warn('Kanelijo ServiceWorker registration failed:', err)
                    })
            })
        }

        // 3. Capture beforeinstallprompt for install banner/actions
        const handleInstallPrompt = (e: Event) => {
            e.preventDefault()
            setInstallPrompt(e)
            ;(window as any).deferredPrompt = e
        }
        window.addEventListener('beforeinstallprompt', handleInstallPrompt)

        // 4. Block Mobile Zoom-In (Safari / iOS & Android WebView double-tap/pinch)
        // iOS gesturestart/gesturechange/gestureend blocker
        const handleGesture = (e: Event) => {
            e.preventDefault()
        }
        document.addEventListener('gesturestart', handleGesture, { passive: false })
        document.addEventListener('gesturechange', handleGesture, { passive: false })
        document.addEventListener('gestureend', handleGesture, { passive: false })

        // Prevent double-tap to zoom on mobile touch devices
        let lastTouchEnd = 0
        const handleTouchEnd = (e: TouchEvent) => {
            const now = Date.now()
            if (now - lastTouchEnd <= 300) {
                e.preventDefault()
            }
            lastTouchEnd = now
        }
        document.addEventListener('touchend', handleTouchEnd, { passive: false })

        // Cleanup
        return () => {
            window.removeEventListener('beforeinstallprompt', handleInstallPrompt)
            document.removeEventListener('gesturestart', handleGesture)
            document.removeEventListener('gesturechange', handleGesture)
            document.removeEventListener('gestureend', handleGesture)
            document.removeEventListener('touchend', handleTouchEnd)
        }
    }, [])

    return null
}
