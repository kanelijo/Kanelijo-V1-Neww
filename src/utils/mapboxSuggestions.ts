/**
 * Mapbox Geocoding & POI Suggestions Utility for Kanelijo
 * Strictly isolates address suggestions to the detected city (e.g. Bhopal, Sehore, Indore).
 * Absolutely no locations outside the detected city's bounding box can pass through.
 */

import { getCityConfig, CityConfig, isPointInCityBbox } from './cityBoundaries'

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || ''

export interface MapboxAddressFeature {
    id: string
    text: string
    place_name: string
    center: [number, number] // [lng, lat]
    context?: Array<{ id: string; text: string }>
    properties?: any
    mainText?: string
    subText?: string
    detectedArea?: string
}

export interface AddressSearchOptions {
    city?: string
    lat?: number
    lng?: number
    strictCityBbox?: boolean
}

/**
 * Searches Mapbox Places with 100% strict confinement to the specified city.
 * Deep locations: street names, colonies, mohallas, building numbers, landmarks.
 */
export async function searchMapboxAddresses(
    query: string,
    options?: AddressSearchOptions
): Promise<MapboxAddressFeature[]> {
    if (!query || query.trim().length < 2) return []

    const cityConfig = getCityConfig(
        options?.city || (options?.lat && options?.lng ? { lat: options.lat, lng: options.lng } : undefined)
    )

    const [centerLng, centerLat] = cityConfig.center
    const [minLng, minLat, maxLng, maxLat] = cityConfig.bbox
    const cleaned = query.trim()

    // Append city name to ensure deep search within city
    const queryWithCity = cleaned.toLowerCase().includes(cityConfig.name.toLowerCase())
        ? cleaned
        : `${cleaned}, ${cityConfig.name}`

    const results: MapboxAddressFeature[] = []
    const seenCoordinates = new Set<string>()

    try {
        if (MAPBOX_TOKEN) {
            // Strictly bound Mapbox request to city bbox and center proximity
            const endpoint = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(queryWithCity)}.json?access_token=${MAPBOX_TOKEN}&country=in&proximity=${centerLng},${centerLat}&bbox=${minLng},${minLat},${maxLng},${maxLat}&types=address,neighborhood,locality,poi&limit=10`

            const res = await fetch(endpoint)
            const data = await res.json()

            if (data.features && Array.isArray(data.features)) {
                for (const f of data.features) {
                    if (f.center && f.center.length === 2) {
                        const [fLng, fLat] = f.center
                        // STRICT ISOLATION CHECK: Reject immediately if outside city bbox
                        if (isPointInCityBbox(fLat, fLng, cityConfig)) {
                            const coordKey = `${fLat.toFixed(4)},${fLng.toFixed(4)}`
                            if (!seenCoordinates.has(coordKey)) {
                                seenCoordinates.add(coordKey)
                                results.push(formatFeature(f, cityConfig.name))
                            }
                        }
                    }
                }
            }

            // If queryWithCity produced 0 results, retry with cleaned query but STILL strictly filter by bbox
            if (results.length === 0 && queryWithCity !== cleaned) {
                const retryEndpoint = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(cleaned)}.json?access_token=${MAPBOX_TOKEN}&country=in&proximity=${centerLng},${centerLat}&bbox=${minLng},${minLat},${maxLng},${maxLat}&types=address,neighborhood,locality,poi&limit=10`
                const retryRes = await fetch(retryEndpoint)
                const retryData = await retryRes.json()

                if (retryData.features && Array.isArray(retryData.features)) {
                    for (const f of retryData.features) {
                        if (f.center && f.center.length === 2) {
                            const [fLng, fLat] = f.center
                            if (isPointInCityBbox(fLat, fLng, cityConfig)) {
                                const coordKey = `${fLat.toFixed(4)},${fLng.toFixed(4)}`
                                if (!seenCoordinates.has(coordKey)) {
                                    seenCoordinates.add(coordKey)
                                    results.push(formatFeature(f, cityConfig.name))
                                }
                            }
                        }
                    }
                }
            }
        }

        // OpenStreetMap Nominatim Fallback with STRICT bounded=1
        if (results.length < 2) {
            const nomQuery = encodeURIComponent(`${cleaned}, ${cityConfig.name}, Madhya Pradesh, India`)
            const nomRes = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&q=${nomQuery}&viewbox=${minLng},${maxLat},${maxLng},${minLat}&bounded=1&limit=6`,
                {
                    headers: { 'Accept-Language': 'en', 'User-Agent': 'Kanelijo-App/1.0' }
                }
            )
            const nomData = await nomRes.json()

            if (Array.isArray(nomData)) {
                for (const item of nomData) {
                    const lat = parseFloat(item.lat)
                    const lon = parseFloat(item.lon)

                    // STRICT ISOLATION CHECK: Reject immediately if outside city bbox
                    if (isPointInCityBbox(lat, lon, cityConfig)) {
                        const coordKey = `${lat.toFixed(4)},${lon.toFixed(4)}`
                        if (!seenCoordinates.has(coordKey)) {
                            seenCoordinates.add(coordKey)
                            const sub = item.address?.suburb || item.address?.neighbourhood || item.address?.residential || item.address?.road || ''
                            const main = item.name || item.display_name.split(',')[0]
                            results.push({
                                id: item.place_id.toString(),
                                text: main,
                                place_name: item.display_name,
                                center: [lon, lat],
                                mainText: main,
                                subText: sub ? `${sub}, ${cityConfig.name}` : `${cityConfig.name}, Madhya Pradesh`,
                                detectedArea: sub || cityConfig.knownAreas[0]
                            })
                        }
                    }
                }
            }
        }
    } catch (err) {
        console.error('Error in searchMapboxAddresses:', err)
    }

    return results.slice(0, 6)
}

/**
 * Formats a raw Mapbox feature with clean mainText and subText for presentation.
 */
function formatFeature(feat: any, defaultCity: string): MapboxAddressFeature {
    const parts = (feat.place_name || '').split(',')
    const mainText = feat.text || parts[0]?.trim() || ''
    const subText = parts.slice(1).map((s: string) => s.trim()).join(', ') || defaultCity
    const detectedArea = extractAreaFromFeature(feat) || undefined

    return {
        ...feat,
        mainText,
        subText,
        detectedArea
    }
}

/**
 * Extracts area / locality from a Mapbox feature or context.
 */
export function extractAreaFromFeature(feature: MapboxAddressFeature): string | null {
    if (!feature) return null

    // 1. Check neighborhood in context (e.g. "Chanakyapuri", "Englishpura", "MP Nagar", "Arera Colony")
    const neighborhood = feature.context?.find(c => c.id?.startsWith('neighborhood'))?.text
    if (neighborhood && neighborhood.trim().length > 0) return neighborhood.trim()

    // 2. Check locality in context
    const locality = feature.context?.find(c => c.id?.startsWith('locality'))?.text
    if (locality && locality.trim().length > 0) return locality.trim()

    // 3. Feature itself is neighborhood or locality
    if (feature.id?.startsWith('neighborhood') || feature.id?.startsWith('locality')) {
        return feature.text.trim()
    }

    // 4. Check subdistrict
    const subdistrict = feature.context?.find(c => c.id?.startsWith('subdistrict'))?.text
    if (subdistrict && subdistrict.trim().length > 0) return subdistrict.trim()

    // 5. Check place
    const place = feature.context?.find(c => c.id?.startsWith('place'))?.text
    if (place && place.trim().length > 0) return place.trim()

    return null
}

/**
 * Searches nearby POIs / landmarks around [lng, lat] via Mapbox POI search.
 */
export async function fetchNearbyLandmarksMapbox(lat: number, lng: number): Promise<string[]> {
    const landmarks: string[] = []
    const seen = new Set<string>()

    try {
        if (MAPBOX_TOKEN) {
            const endpoint = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&types=poi&limit=8`
            const res = await fetch(endpoint)
            const data = await res.json()
            if (data.features) {
                for (const f of data.features) {
                    const name = f.text
                    if (name && !seen.has(name.toLowerCase())) {
                        seen.add(name.toLowerCase())
                        landmarks.push(`Near ${name}`)
                    }
                }
            }
        }
    } catch (err) {
        console.error('Error fetching Mapbox POIs:', err)
    }

    return landmarks.slice(0, 5)
}

/**
 * Reverse geocodes coordinates to find address, locality, city, and nearby landmarks.
 */
export async function reverseGeocodeMapbox(
    lat: number,
    lng: number
): Promise<{ address?: string; area?: string; city?: string; landmarks: string[] }> {
    let address = ''
    let area = ''
    let city = ''
    const landmarks: string[] = []

    try {
        if (MAPBOX_TOKEN) {
            const endpoint = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&types=address,neighborhood,locality,poi,place&limit=6`
            const res = await fetch(endpoint)
            const data = await res.json()
            if (data.features && data.features.length > 0) {
                const primary = data.features[0]
                address = primary.place_name
                area = extractAreaFromFeature(primary) || ''

                // Extract city from place context
                const placeContext = primary.context?.find((c: any) => c.id?.startsWith('place'))
                if (placeContext) {
                    city = placeContext.text
                }

                const seen = new Set<string>()
                for (const f of data.features) {
                    if (f.id?.startsWith('poi') && f.text && !seen.has(f.text.toLowerCase())) {
                        seen.add(f.text.toLowerCase())
                        landmarks.push(`Near ${f.text}`)
                    }
                }
            }
        } else {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`, {
                headers: { 'Accept-Language': 'en', 'User-Agent': 'Kanelijo-App/1.0' }
            })
            const data = await res.json()
            if (data) {
                address = data.display_name || ''
                area = data.address?.suburb || data.address?.neighbourhood || data.address?.residential || data.address?.city || ''
                city = data.address?.city || data.address?.town || ''
            }
        }
    } catch (err) {
        console.error('Error in reverseGeocodeMapbox:', err)
    }

    return { address, area, city, landmarks }
}
