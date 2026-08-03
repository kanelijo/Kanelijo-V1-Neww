'use client'

import { useEffect, useState } from 'react'

let isScriptLoading = false
let isScriptLoaded = false
const callbacks: (() => void)[] = []

export function useGoogleMaps() {
    const [loaded, setLoaded] = useState(isScriptLoaded)

    useEffect(() => {
        if (isScriptLoaded) {
            setLoaded(true)
            return
        }

        const handleLoad = () => {
            isScriptLoaded = true
            setLoaded(true)
            callbacks.forEach((cb) => cb())
        }

        if (isScriptLoading) {
            callbacks.push(handleLoad)
            return
        }

        isScriptLoading = true
        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''
        
        // Create script tag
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
