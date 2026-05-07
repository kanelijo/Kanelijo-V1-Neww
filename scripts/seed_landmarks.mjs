import { readFileSync } from 'fs'

// Load token from .env.local
const envContent = readFileSync('.env.local', 'utf-8')
const tokenMatch = envContent.match(/NEXT_PUBLIC_MAPBOX_TOKEN="?([^"\n]+)"?/)
const MAPBOX_TOKEN = tokenMatch?.[1]?.trim()

if (!MAPBOX_TOKEN) {
    console.error('No Mapbox token found')
    process.exit(1)
}
console.error('Token loaded:', MAPBOX_TOKEN.substring(0, 20) + '...')

const landmarks = [
    { name: 'SV College Sehore', aliases: ['sv', 'sv clg', 'sarojini vilas', 'sv college'], category: 'college' },
    { name: 'Govt PG College Sehore', aliases: ['govt college', 'government college', 'pg college'], category: 'college' },
    { name: 'LNCT Bhopal', aliases: ['lnct', 'lakshmi narain'], category: 'college' },
    { name: 'MANIT Bhopal', aliases: ['manit', 'maulana azad', 'nit bhopal'], category: 'college' },
    { name: 'Chanakya Library Sehore', aliases: ['chanakya', 'chanakya lib', 'chanakya library'], category: 'library' },
    { name: 'District Library Sehore', aliases: ['district library', 'govt library'], category: 'library' },
    { name: 'District Hospital Sehore', aliases: ['govt hospital', 'district hospital', 'sehore hospital'], category: 'hospital' },
    { name: 'Bansal Hospital Sehore', aliases: ['bansal', 'bansal hospital'], category: 'hospital' },
    { name: 'Salkanpur Temple', aliases: ['salkanpur', 'bijasan mata'], category: 'temple' },
    { name: 'Sehore Bus Stand', aliases: ['bus stand', 'bus station', 'sehore bus'], category: 'transport' },
    { name: 'Sehore Railway Station', aliases: ['railway station', 'sehore station'], category: 'transport' },
    { name: 'Bhopal Junction Railway Station', aliases: ['bhopal station', 'bhopal junction'], category: 'transport' },
    { name: 'Habibganj Railway Station Bhopal', aliases: ['habibganj', 'rani kamlapati'], category: 'transport' },
    { name: 'Englishpura Sehore', aliases: ['englishpura', 'english pura'], category: 'area' },
    { name: 'Chanakyapuri Sehore', aliases: ['chanakyapuri', 'chanakya puri'], category: 'area' },
    { name: 'Avadhpuri Sehore', aliases: ['avadhpuri', 'avadh puri'], category: 'area' },
    { name: 'Ganga Ashram Sehore', aliases: ['ganga ashram', 'gangashram'], category: 'area' },
    { name: 'Kendriya Vidyalaya Sehore', aliases: ['kv', 'kendriya vidyalaya', 'kv sehore'], category: 'school' },
    { name: 'Sehore Collectorate', aliases: ['collector office', 'collectorate'], category: 'government' },
    { name: 'DB Mall Bhopal', aliases: ['db mall', 'db city'], category: 'market' },
    { name: 'Sehore Main Market', aliases: ['main market', 'bazar', 'market'], category: 'market' },
    { name: 'RGPV Bhopal', aliases: ['rgpv', 'rajiv gandhi university'], category: 'college' },
]

async function geocode(query) {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?country=IN&proximity=77.0849,23.2599&language=en&limit=1&access_token=${MAPBOX_TOKEN}`
    try {
        const res = await fetch(url)
        const data = await res.json()
        if (data.features && data.features.length > 0) {
            const [lng, lat] = data.features[0].center
            return { lat, lng, place_name: data.features[0].place_name }
        }
    } catch (e) {
        console.error(`Error geocoding ${query}:`, e.message)
    }
    return null
}

async function main() {
    const results = []
    
    for (const lm of landmarks) {
        const geo = await geocode(lm.name)
        if (geo) {
            const aliasArray = lm.aliases.map(a => `'${a.replace(/'/g, "''")}'`).join(', ')
            const cleanName = lm.name.replace(/'/g, "''")
            const city = lm.name.includes('Bhopal') ? 'Bhopal' : 'Sehore'
            results.push(`  ('${cleanName}', ARRAY[${aliasArray}], '${lm.category}', ${geo.lat}, ${geo.lng}, '${city}')`)
            console.error(`✅ ${lm.name} → ${geo.lat}, ${geo.lng} (${geo.place_name})`)
        } else {
            console.error(`❌ ${lm.name} — not found`)
        }
        await new Promise(r => setTimeout(r, 250))
    }
    
    // Output the full SQL
    console.log(`-- Kanelijo Smart Search: Landmarks Table + Seed Data
-- Generated from Mapbox Geocoding API on ${new Date().toISOString().split('T')[0]}
-- Run this in Supabase SQL Editor

-- 1. Create landmarks table
CREATE TABLE IF NOT EXISTS public.landmarks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    aliases TEXT[] DEFAULT '{}',
    category TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    city TEXT DEFAULT 'Sehore',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Create index for fast text search on name and aliases
CREATE INDEX IF NOT EXISTS idx_landmarks_name ON public.landmarks USING gin (to_tsvector('english', name));

-- 3. Seed data
INSERT INTO public.landmarks (name, aliases, category, latitude, longitude, city) VALUES
${results.join(',\n')};

-- 4. Haversine distance function (km)
CREATE OR REPLACE FUNCTION haversine_distance(
    lat1 DOUBLE PRECISION, lng1 DOUBLE PRECISION,
    lat2 DOUBLE PRECISION, lng2 DOUBLE PRECISION
) RETURNS DOUBLE PRECISION AS $$
DECLARE
    R CONSTANT DOUBLE PRECISION := 6371;
    dlat DOUBLE PRECISION;
    dlng DOUBLE PRECISION;
    a DOUBLE PRECISION;
BEGIN
    dlat := radians(lat2 - lat1);
    dlng := radians(lng2 - lng1);
    a := sin(dlat/2)^2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlng/2)^2;
    RETURN R * 2 * asin(sqrt(a));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- 5. Smart search RPC function
CREATE OR REPLACE FUNCTION search_rooms_smart(
    search_text TEXT DEFAULT NULL,
    near_lat DOUBLE PRECISION DEFAULT NULL,
    near_lng DOUBLE PRECISION DEFAULT NULL,
    filter_type TEXT DEFAULT NULL,
    filter_tenant TEXT DEFAULT NULL,
    max_budget INTEGER DEFAULT NULL,
    filter_area TEXT DEFAULT NULL,
    filter_city TEXT DEFAULT NULL,
    result_limit INTEGER DEFAULT 50
)
RETURNS TABLE (
    id UUID,
    title TEXT,
    room_type TEXT,
    tenant_type TEXT,
    rent_monthly INTEGER,
    security_deposit INTEGER,
    address TEXT,
    landmark TEXT,
    images TEXT[],
    amenities TEXT[],
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    nearby_places JSONB,
    owner_id UUID,
    created_at TIMESTAMPTZ,
    average_rating NUMERIC,
    total_ratings BIGINT,
    distance_km DOUBLE PRECISION,
    relevance_score DOUBLE PRECISION
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        r.id, r.title, r.room_type, r.tenant_type,
        r.rent_monthly, r.security_deposit, r.address, r.landmark,
        r.images, r.amenities, r.latitude, r.longitude,
        r.nearby_places, r.owner_id, r.created_at,
        COALESCE(r.average_rating, 0)::NUMERIC AS average_rating,
        COALESCE(r.total_ratings, 0)::BIGINT AS total_ratings,
        
        -- Distance from search point
        CASE 
            WHEN near_lat IS NOT NULL AND near_lng IS NOT NULL 
                 AND r.latitude IS NOT NULL AND r.longitude IS NOT NULL
            THEN ROUND(haversine_distance(near_lat, near_lng, r.latitude, r.longitude)::NUMERIC, 2)::DOUBLE PRECISION
            ELSE NULL
        END AS distance_km,
        
        -- Relevance score (higher = better)
        (
            CASE 
                WHEN near_lat IS NOT NULL AND r.latitude IS NOT NULL 
                THEN GREATEST(0, 40 - (haversine_distance(near_lat, near_lng, r.latitude, r.longitude) * 8))
                ELSE 20
            END
            + COALESCE(r.average_rating, 0) * 5
            + CASE 
                WHEN r.rent_monthly <= 3000 THEN 15
                WHEN r.rent_monthly <= 5000 THEN 12
                WHEN r.rent_monthly <= 8000 THEN 8
                ELSE 4
              END
            + LEAST(10, COALESCE(array_length(r.images, 1), 0) * 2 + COALESCE(array_length(r.amenities, 1), 0))
            + GREATEST(0, 10 - EXTRACT(DAY FROM (NOW() - r.created_at)))
        )::DOUBLE PRECISION AS relevance_score

    FROM rooms_with_ratings r
    WHERE 
        (search_text IS NULL OR 
         r.title ILIKE '%' || search_text || '%' OR 
         r.address ILIKE '%' || search_text || '%' OR 
         r.landmark ILIKE '%' || search_text || '%' OR
         r.nearby_places::TEXT ILIKE '%' || search_text || '%')
        AND (filter_type IS NULL OR r.room_type = filter_type)
        AND (filter_tenant IS NULL OR r.tenant_type = filter_tenant)
        AND (max_budget IS NULL OR r.rent_monthly <= max_budget)
        AND (filter_area IS NULL OR r.landmark = filter_area)
        AND (filter_city IS NULL OR r.address ILIKE '%' || filter_city || '%')
    
    ORDER BY 
        CASE WHEN near_lat IS NOT NULL THEN 0 ELSE 1 END,
        relevance_score DESC
    LIMIT result_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- 6. Find landmark by search text (used to resolve "near X" queries)
CREATE OR REPLACE FUNCTION find_landmark(search_text TEXT)
RETURNS TABLE (
    landmark_name TEXT,
    landmark_lat DOUBLE PRECISION, 
    landmark_lng DOUBLE PRECISION
) AS $$
BEGIN
    RETURN QUERY
    SELECT l.name, l.latitude, l.longitude
    FROM public.landmarks l
    WHERE 
        l.name ILIKE '%' || search_text || '%'
        OR search_text ILIKE ANY(SELECT '%' || unnest(l.aliases) || '%')
    LIMIT 1;
END;
$$ LANGUAGE plpgsql STABLE;
`)
}

main()
