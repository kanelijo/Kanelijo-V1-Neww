'use client'

import { calculateDistanceKm, getCityConfig, CityConfig } from './cityBoundaries'

export interface UserLocationResult {
    city: string
    coordinates?: [number, number] // [lng, lat]
    source: 'stored' | 'gps' | 'ip' | 'default'
}

/**
 * Returns stored city if user previously visited or selected a city.
 */
export function getStoredCity(): string | null {
    if (typeof window === 'undefined') return null
    try {
        const stored = localStorage.getItem('kanelijo_user_city')
        if (stored && ['Bhopal', 'Sehore', 'Indore'].includes(stored)) {
            return stored
        }
    } catch {}
    return null
}

/**
 * Saves detected or selected city to localStorage and cookie.
 */
export function setStoredCity(cityName: string, coords?: { lat: number; lng: number }) {
    if (typeof window === 'undefined') return
    try {
        localStorage.setItem('kanelijo_user_city', cityName)
        if (coords) {
            localStorage.setItem('kanelijo_user_lat', coords.lat.toString())
            localStorage.setItem('kanelijo_user_lng', coords.lng.toString())
        }
        document.cookie = `kanelijo_city=${encodeURIComponent(cityName)}; path=/; max-age=2592000` // 30 days
    } catch {}
}

/**
 * Auto-detects the user's city:
 * 1. Checks stored city
 * 2. Tries browser GPS geolocation (instant precision)
 * 3. Falls back to /api/detect-city (IP geolocation)
 * 4. Falls back to Bhopal
 */
export async function detectUserCity(): Promise<UserLocationResult> {
    if (typeof window === 'undefined') {
        return { city: 'Bhopal', source: 'default' }
    }

    // 1. Check stored city
    const stored = getStoredCity()
    if (stored) {
        return { city: stored, source: 'stored' }
    }

    // 2. Try browser geolocation
    const gpsPromise = new Promise<UserLocationResult | null>((resolve) => {
        if (!navigator.geolocation) {
            resolve(null)
            return
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude
                const lng = pos.coords.longitude

                // Exact proximity check to our active cities:
                // Sehore is ~38km west of Bhopal
                const dSehore = calculateDistanceKm(lat, lng, 23.2033, 77.0844)
                const dBhopal = calculateDistanceKm(lat, lng, 23.2599, 77.4126)
                const dIndore = calculateDistanceKm(lat, lng, 22.7196, 75.8577)

                let detected = 'Bhopal'
                if (dSehore <= 25) {
                    detected = 'Sehore'
                } else if (dBhopal <= 35) {
                    detected = 'Bhopal'
                } else if (dIndore <= 35) {
                    detected = 'Indore'
                } else {
                    // Reverse geocode if outside primary clusters
                    const matched = getCityConfig({ lat, lng })
                    detected = matched.name
                }

                setStoredCity(detected, { lat, lng })
                resolve({ city: detected, coordinates: [lng, lat], source: 'gps' })
            },
            () => resolve(null),
            { enableHighAccuracy: true, timeout: 4000, maximumAge: 60000 }
        )
    })

    // 3. Try IP detection in parallel
    const ipPromise = fetch('/api/detect-city')
        .then(res => res.json())
        .then(data => {
            if (data?.city && ['Bhopal', 'Sehore', 'Indore'].includes(data.city)) {
                return { city: data.city, source: 'ip' as const }
            }
            return null
        })
        .catch(() => null)

    // Wait for GPS first, then IP, then default
    const gpsResult = await Promise.race([
        gpsPromise,
        new Promise<null>((r) => setTimeout(() => r(null), 2500)) // 2.5s cap for GPS
    ])

    if (gpsResult) return gpsResult

    const ipResult = await ipPromise
    if (ipResult) {
        setStoredCity(ipResult.city)
        return ipResult
    }

    return { city: 'Bhopal', source: 'default' }
}
