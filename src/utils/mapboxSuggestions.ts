/**
 * Mapbox Geocoding & POI Suggestions Utility for Kanelijo
 * Provides hyper-local address search, locality / area auto-detection, and nearby landmark suggestions.
 * Restricts or strictly biases suggestions to the detected city (Bhopal, Sehore, Indore, etc.)
 * so out-of-state or faraway results never pollute user search.
 */

import { getCityConfig, CityConfig, CITIES_CONFIG } from './cityBoundaries'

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
 * Searches Mapbox Places with strict local bias to the detected city.
 * Deep locations: addresses, street names, colonies, mohallas, POIs, landmarks.
 */
export async function searchMapboxAddresses(
    query: string,
    options?: AddressSearchOptions
): Promise<MapboxAddressFeature[]> {
    if (!query || query.trim().length < 2) return []

    const cityConfig = getCityConfig(
        options?.city || (options?.lat && options?.lng ? { lat: options.lat, lng: options.lng } : undefined)
    )

    const [centerLng, centerLat] = (options?.lng && options?.lat)
        ? [options.lng, options.lat]
        : cityConfig.center

    try {
        if (MAPBOX_TOKEN) {
            // Include proximity and optional city bounding box
            const bboxParam = options?.strictCityBbox !== false
                ? `&bbox=${cityConfig.bbox.join(',')}`
                : ''

            // Focus on deep local types: address, neighborhood, locality, poi (NOT generic region/country)
            const endpoint = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&country=in&proximity=${centerLng},${centerLat}${bboxParam}&types=address,neighborhood,locality,poi&limit=8`

            const res = await fetch(endpoint)
            const data = await res.json()

            let features: MapboxAddressFeature[] = (data.features || []).map((feat: any) => formatFeature(feat, cityConfig.name))

            // If strict bbox returned few results, try without strict bbox but with strong proximity and MP filter
            if (features.length < 3) {
                const wideEndpoint = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&country=in&proximity=${centerLng},${centerLat}&types=address,neighborhood,locality,poi&limit=8`
                const wideRes = await fetch(wideEndpoint)
                const wideData = await wideRes.json()

                if (wideData.features) {
                    const wideFeatures = wideData.features
                        .map((feat: any) => formatFeature(feat, cityConfig.name))
                        // Discard out-of-state results unless user explicitly searched for another state
                        .filter((feat: MapboxAddressFeature) => isLocalToRegion(feat, cityConfig))

                    // Merge deduplicated
                    const existingIds = new Set(features.map(f => f.id))
                    for (const wf of wideFeatures) {
                        if (!existingIds.has(wf.id)) {
                            features.push(wf)
                        }
                    }
                }
            }

            if (features.length > 0) {
                return features.slice(0, 7)
            }
        }

        // Fallback to OpenStreetMap Nominatim with viewbox bounded to the city
        const [minLng, minLat, maxLng, maxLat] = cityConfig.bbox
        const nomQuery = encodeURIComponent(
            query.toLowerCase().includes(cityConfig.name.toLowerCase())
                ? query
                : `${query}, ${cityConfig.name}, Madhya Pradesh, India`
        )

        const nomRes = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&q=${nomQuery}&viewbox=${minLng},${maxLat},${maxLng},${minLat}&bounded=0&limit=6`,
            {
                headers: { 'Accept-Language': 'en', 'User-Agent': 'Kanelijo-App/1.0' }
            }
        )
        const nomData = await nomRes.json()

        if (Array.isArray(nomData)) {
            return nomData.map((item: any) => {
                const sub = item.address?.suburb || item.address?.neighbourhood || item.address?.residential || item.address?.road || ''
                const city = item.address?.city || item.address?.town || cityConfig.name
                const main = item.name || item.display_name.split(',')[0]
                const full = item.display_name

                return {
                    id: item.place_id.toString(),
                    text: main,
                    place_name: full,
                    center: [parseFloat(item.lon), parseFloat(item.lat)],
                    mainText: main,
                    subText: sub ? `${sub}, ${city}` : `${city}, Madhya Pradesh`,
                    detectedArea: sub || cityConfig.knownAreas[0],
                    context: [
                        item.address?.suburb && { id: 'neighborhood.suburb', text: item.address.suburb },
                        item.address?.neighbourhood && { id: 'neighborhood.nom', text: item.address.neighbourhood },
                        item.address?.residential && { id: 'neighborhood.res', text: item.address.residential },
                        item.address?.city && { id: 'place.city', text: item.address.city },
                        item.address?.town && { id: 'place.town', text: item.address.town },
                    ].filter(Boolean) as Array<{ id: string; text: string }>
                }
            })
        }
    } catch (err) {
        console.error('Error searching addresses:', err)
    }

    return []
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
 * Ensures feature belongs to the local state (Madhya Pradesh) and not faraway states like TN, Maharashtra, Karnataka.
 */
function isLocalToRegion(feature: MapboxAddressFeature, cityConfig: CityConfig): boolean {
    const textAndContext = [
        feature.place_name,
        feature.text,
        ...(feature.context?.map(c => c.text) || [])
    ].join(' ').toLowerCase()

    // If it mentions Madhya Pradesh, Bhopal, Sehore, Indore -> definitely local
    if (
        textAndContext.includes('madhya pradesh') ||
        textAndContext.includes(cityConfig.name.toLowerCase()) ||
        textAndContext.includes('bhopal') ||
        textAndContext.includes('sehore') ||
        textAndContext.includes('indore')
    ) {
        return true
    }

    // Exclude obvious other states
    const otherStates = ['karnataka', 'tamil nadu', 'kerala', 'maharashtra', 'gujarat', 'telangana', 'andhra pradesh', 'delhi', 'punjab', 'haryana', 'west bengal', 'odisha', 'bihar']
    for (const state of otherStates) {
        if (textAndContext.includes(state)) {
            return false
        }
    }

    return true
}

/**
 * Extracts area / locality from a Mapbox feature or context.
 */
export function extractAreaFromFeature(feature: MapboxAddressFeature): string | null {
    if (!feature) return null

    // 1. Check neighborhood in context (most granular, e.g. "Chanakyapuri", "Englishpura", "Arera Colony")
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

    // 5. Check place (city/town, e.g. "Sehore", "Bhopal")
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

                // Extract city from place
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
