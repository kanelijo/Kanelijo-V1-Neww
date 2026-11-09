/**
 * Mapbox Geocoding & POI Suggestions Utility for Kanelijo
 * Provides live address search, locality / area auto-detection, and nearby landmark suggestions.
 * Includes graceful fallback to OpenStreetMap Nominatim.
 */

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || ''

export interface MapboxAddressFeature {
    id: string
    text: string
    place_name: string
    center: [number, number] // [lng, lat]
    context?: Array<{ id: string; text: string }>
    properties?: any
}

/**
 * Searches Mapbox Places (with OpenStreetMap Nominatim fallback) for address autocomplete suggestions.
 */
export async function searchMapboxAddresses(query: string): Promise<MapboxAddressFeature[]> {
    if (!query || query.trim().length < 3) return []

    try {
        if (MAPBOX_TOKEN) {
            const endpoint = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&country=in&types=address,neighborhood,locality,poi,place&limit=5`
            const res = await fetch(endpoint)
            const data = await res.json()
            if (data.features && data.features.length > 0) {
                return data.features
            }
        }

        // Fallback to OpenStreetMap Nominatim
        const nomQuery = encodeURIComponent(
            query.toLowerCase().includes('india') ? query : `${query}, India`
        )
        const nomRes = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&q=${nomQuery}&countrycodes=in&limit=5`,
            {
                headers: { 'Accept-Language': 'en', 'User-Agent': 'Kanelijo-App/1.0' }
            }
        )
        const nomData = await nomRes.json()
        if (Array.isArray(nomData)) {
            return nomData.map((item: any) => ({
                id: item.place_id.toString(),
                text: item.name || item.display_name.split(',')[0],
                place_name: item.display_name,
                center: [parseFloat(item.lon), parseFloat(item.lat)],
                context: [
                    item.address?.suburb && { id: 'neighborhood.suburb', text: item.address.suburb },
                    item.address?.neighbourhood && { id: 'neighborhood.nom', text: item.address.neighbourhood },
                    item.address?.residential && { id: 'neighborhood.res', text: item.address.residential },
                    item.address?.city && { id: 'place.city', text: item.address.city },
                    item.address?.town && { id: 'place.town', text: item.address.town },
                    item.address?.county && { id: 'district.county', text: item.address.county },
                ].filter(Boolean) as Array<{ id: string; text: string }>
            }))
        }
    } catch (err) {
        console.error('Error searching addresses:', err)
    }
    return []
}

/**
 * Extracts area / locality from a Mapbox feature or context.
 */
export function extractAreaFromFeature(feature: MapboxAddressFeature): string | null {
    if (!feature) return null

    // 1. Check neighborhood in context (most granular, e.g. "Chanakyapuri", "Englishpura")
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
 * Reverse geocodes coordinates to find address, locality, and nearby landmarks.
 */
export async function reverseGeocodeMapbox(lat: number, lng: number): Promise<{ address?: string; area?: string; landmarks: string[] }> {
    let address = ''
    let area = ''
    const landmarks: string[] = []

    try {
        if (MAPBOX_TOKEN) {
            const endpoint = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&types=address,neighborhood,locality,poi&limit=6`
            const res = await fetch(endpoint)
            const data = await res.json()
            if (data.features && data.features.length > 0) {
                const primary = data.features[0]
                address = primary.place_name
                area = extractAreaFromFeature(primary) || ''
                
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
            }
        }
    } catch (err) {
        console.error('Error in reverseGeocodeMapbox:', err)
    }

    return { address, area, landmarks }
}
