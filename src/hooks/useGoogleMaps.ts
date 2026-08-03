'use client'

import { useEffect, useState } from 'react'

export function useGoogleMaps() {
    const [status, setStatus] = useState<{ isLoaded: boolean; error: string | null }>({
        isLoaded: false,
        error: null
    })

    useEffect(() => {
        // 1. If google maps is already loaded globally, mark as loaded
        if (typeof window !== 'undefined' && window.google && window.google.maps) {
            setStatus({ isLoaded: true, error: null })
            return
        }

        const handleLoad = () => {
            setStatus({ isLoaded: true, error: null })
        }

        const handleError = () => {
            setStatus({ isLoaded: false, error: 'Failed to load Google Maps script. Check network connection or API restrictions.' })
        }

        // 2. Check if the script has already been added to the DOM
        const existingScript = document.querySelector('script[src*="maps.googleapis.com/maps/api/js"]')
        if (existingScript) {
            existingScript.addEventListener('load', handleLoad)
            existingScript.addEventListener('error', handleError)
            // Fallback: if script loaded before event listener was added
            if (window.google && window.google.maps) {
                setStatus({ isLoaded: true, error: null })
            }
            return () => {
                existingScript.removeEventListener('load', handleLoad)
                existingScript.removeEventListener('error', handleError)
            }
        }

        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''
        if (!apiKey) {
            setStatus({ 
                isLoaded: false, 
                error: 'Google Maps API key is missing. Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in your deployment environment variables.' 
            })
            return
        }

        // 3. Append script tag
        const script = document.createElement('script')
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
        script.async = true
        script.defer = true
        script.addEventListener('load', handleLoad)
        script.addEventListener('error', handleError)
        document.head.appendChild(script)

        return () => {
            script.removeEventListener('load', handleLoad)
            script.removeEventListener('error', handleError)
        }
    }, [])

    return status
}
