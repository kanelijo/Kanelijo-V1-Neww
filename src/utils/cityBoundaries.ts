/**
 * City Boundaries, Bounding Boxes & GeoJSON Polygon Definitions for Kanelijo
 * Ensures high-accuracy spatial localization for Bhopal, Sehore, Indore and other MP regions.
 * Used to constrain Mapbox Geocoding and draw visual boundary lines on the map.
 */

export interface CityConfig {
    name: string
    state: string
    center: [number, number] // [lng, lat]
    bbox: [number, number, number, number] // [minLng, minLat, maxLng, maxLat]
    zoom: number
    knownAreas: string[]
    boundaryGeoJson: GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon>
}

// Accurate municipal perimeter for Bhopal (Bhopal Municipal Corporation)
const BHOPAL_COORDINATES: [number, number][] = [
    [77.2800, 23.3200], // Airport / Gandhi Nagar North-West
    [77.3400, 23.3500], // Lambakheda
    [77.3900, 23.3450], // Karond / Chhola
    [77.4500, 23.3300], // Sukhi Sewaniya / Ayodhya Bypass North
    [77.5100, 23.3000], // Bhanpur / Anand Nagar
    [77.5450, 23.2700], // Govindpura / Piplani East
    [77.5400, 23.2200], // Barkhera / BHEL South-East
    [77.5200, 23.1800], // Bagsewaniya / Katara Hills
    [77.4800, 23.1400], // Misrod / Hoshangabad Rd South
    [77.4300, 23.1450], // Kolar / Samardha
    [77.3900, 23.1600], // Salaiya / Nayapura
    [77.3500, 23.1900], // Neelbad / Bhadbhada Dam
    [77.3000, 23.2200], // Bada Talab (Upper Lake) South-West
    [77.2600, 23.2600], // Bairagarh (Sant Hirdaram Nagar) West
    [77.2650, 23.2950], // Halalpur / Lalghati North-West
    [77.2800, 23.3200]  // Closing back
]

// Accurate municipal perimeter for Sehore (Sehore Municipal Council)
const SEHORE_COORDINATES: [number, number][] = [
    [77.0600, 23.2450], // Bypass North / Crescent area
    [77.0950, 23.2450], // Lisariya North-East
    [77.1300, 23.2300], // Bhopal Naka / Highway Entry
    [77.1400, 23.2050], // Housing Board Colony East
    [77.1350, 23.1800], // Sherpur / Murdi Mohalla East
    [77.1100, 23.1650], // Sugar Factory / Railway Station South-East
    [77.0750, 23.1600], // Mandi South
    [77.0500, 23.1650], // Kasba / River Sevan South-West
    [77.0300, 23.1850], // Chanakyapuri West
    [77.0250, 23.2100], // Englishpura West
    [77.0400, 23.2350], // Ganga Ashram North-West
    [77.0600, 23.2450]  // Closing back
]

// Accurate municipal perimeter for Indore (Indore Municipal Corporation)
const INDORE_COORDINATES: [number, number][] = [
    [75.8100, 22.7900], // Super Corridor / Airport North
    [75.8750, 22.7850], // Vijay Nagar / MR 10 North-East
    [75.9350, 22.7600], // Radisson Square / Bypass East
    [75.9450, 22.7150], // Bengali Square / Khajrana East
    [75.9200, 22.6700], // Tejaji Nagar / Bypass South-East
    [75.8700, 22.6500], // Bhanwarkuan / Rajiv Gandhi Circle South
    [75.8200, 22.6600], // Rau / Silicon City South-West
    [75.7900, 22.7000], // Annapurna / Rajendra Nagar West
    [75.7800, 22.7500], // Airport Road / Dhar Rd West
    [75.8100, 22.7900]  // Closing back
]

export const CITIES_CONFIG: Record<string, CityConfig> = {
    Bhopal: {
        name: 'Bhopal',
        state: 'Madhya Pradesh',
        center: [77.4126, 23.2599],
        bbox: [77.2400, 23.1200, 77.5600, 23.3600],
        zoom: 12.8,
        knownAreas: [
            'MP Nagar',
            'Arera Colony',
            'Indrapuri',
            'Shahpura',
            'Kolar Road',
            'Ayodhya Bypass',
            'Bairagarh',
            'Hoshangabad Road',
            'Karond',
            'BHEL / Piplani',
            'Chunabhatti',
            'Nehru Nagar',
            'Kohefiza',
            'Bawadiya Kalan',
            'Katara Hills',
            'Gulmohar',
            'Lalghati'
        ],
        boundaryGeoJson: {
            type: 'Feature',
            properties: { name: 'Bhopal Municipal Corporation' },
            geometry: {
                type: 'Polygon',
                coordinates: [BHOPAL_COORDINATES]
            }
        }
    },
    Sehore: {
        name: 'Sehore',
        state: 'Madhya Pradesh',
        center: [77.0844, 23.2033],
        bbox: [77.0200, 23.1500, 77.1500, 23.2600],
        zoom: 13.5,
        knownAreas: [
            'Englishpura',
            'Chanakyapuri',
            'Ganga Ashram',
            'Housing Board Colony',
            'Bhopal Naka',
            'Murdi Mohalla',
            'Station Road',
            'Mandi',
            'Sherpur',
            'Avadhpuri',
            'Badia Khedi',
            'Sindhi Colony'
        ],
        boundaryGeoJson: {
            type: 'Feature',
            properties: { name: 'Sehore Municipal Council' },
            geometry: {
                type: 'Polygon',
                coordinates: [SEHORE_COORDINATES]
            }
        }
    },
    Indore: {
        name: 'Indore',
        state: 'Madhya Pradesh',
        center: [75.8577, 22.7196],
        bbox: [75.7600, 22.6400, 75.9500, 22.8000],
        zoom: 12.5,
        knownAreas: [
            'Vijay Nagar',
            'Bhanwarkuan',
            'Palasia',
            'Geeta Bhawan',
            'Rajwada',
            'Bengali Square',
            'Rau',
            'Sapna Sangeeta',
            'LIG Colony',
            'Mahalaxmi Nagar',
            'Super Corridor',
            'Sudama Nagar'
        ],
        boundaryGeoJson: {
            type: 'Feature',
            properties: { name: 'Indore Municipal Corporation' },
            geometry: {
                type: 'Polygon',
                coordinates: [INDORE_COORDINATES]
            }
        }
    }
}

/**
 * Calculates straight-line distance in km between two GPS coordinates (Haversine formula).
 */
export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371 // Earth's radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180)
    const dLon = (lon2 - lon1) * (Math.PI / 180)
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
}

/**
 * Resolves the closest supported city configuration based on coordinates or city name.
 */
export function getCityConfig(cityNameOrCoords?: string | { lat: number; lng: number }): CityConfig {
    // If coordinates are provided, find closest city
    if (cityNameOrCoords && typeof cityNameOrCoords === 'object') {
        const { lat, lng } = cityNameOrCoords
        let closestCity = CITIES_CONFIG.Bhopal
        let minDistance = Infinity

        for (const key of Object.keys(CITIES_CONFIG)) {
            const config = CITIES_CONFIG[key]
            const dist = calculateDistanceKm(lat, lng, config.center[1], config.center[0])
            if (dist < minDistance) {
                minDistance = dist
                closestCity = config
            }
        }

        // Return closest city
        return closestCity
    }

    // If city name is provided as string
    if (typeof cityNameOrCoords === 'string') {
        const normalized = cityNameOrCoords.trim().toLowerCase()
        if (normalized.includes('sehore')) return CITIES_CONFIG.Sehore
        if (normalized.includes('indore')) return CITIES_CONFIG.Indore
        if (normalized.includes('bhopal')) return CITIES_CONFIG.Bhopal
    }

    // Default to Bhopal (primary student hub)
    return CITIES_CONFIG.Bhopal
}

/**
 * Checks if a point is within a city's bounding box.
 */
export function isPointInCityBbox(lat: number, lng: number, cityConfig: CityConfig): boolean {
    const [minLng, minLat, maxLng, maxLat] = cityConfig.bbox
    return lng >= minLng && lng <= maxLng && lat >= minLat && lat <= maxLat
}
