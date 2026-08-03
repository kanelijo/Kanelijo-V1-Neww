'use client'

import { useEffect, useState } from 'react'

export function useGoogleMaps() {
    const [loaded, setLoaded] = useState(false)

    useEffect(() => {
        // 1. If google maps is already loaded globally, mark as loaded
        if (typeof window !== 'undefined' && window.google && window.google.maps) {
            setLoaded(true)
            return
        }

        const handleLoad = () => {
            setLoaded(true)
        }

        // 2. Check if the script has already been added to the DOM
        const existingScript = document.querySelector('script[src*="maps.googleapis.com/maps/api/js"]')
        if (existingScript) {
            existingScript.addEventListener('load', handleLoad)
            // Fallback: if script loaded before event listener was added
            if (window.google && window.google.maps) {
                setLoaded(true)
            }
            return () => {
                existingScript.removeEventListener('load', handleLoad)
            }
        }

        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''
        if (!apiKey) {
            console.warn("Google Maps API key is missing in environment variables (.env.local). Please restart your dev server after adding it.")
            return
        }

        // 3. Append script tag
        const script = document.createElement('script')
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
        script.async = true
        script.defer = true
        script.addEventListener('load', handleLoad)
        document.head.appendChild(script)

        return () => {
            script.removeEventListener('load', handleLoad)
        }
    }, [])

    return loaded
}
