-- Kanelijo Smart Search: Landmarks + Haversine + Smart Search RPC
-- Run this in Supabase SQL Editor
-- Generated on 2026-05-07

-- ============================================================
-- 1. LANDMARKS TABLE
-- ============================================================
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

CREATE INDEX IF NOT EXISTS idx_landmarks_name ON public.landmarks USING gin (to_tsvector('english', name));

-- ============================================================
-- 2. SEED SEHORE + BHOPAL LANDMARKS (coordinates from Mapbox, manually corrected)
-- ============================================================
INSERT INTO public.landmarks (name, aliases, category, latitude, longitude, city) VALUES
  -- Colleges
  ('SV College Sehore', ARRAY['sv', 'sv clg', 'sarojini vilas', 'sv college'], 'college', 23.2005, 77.0880, 'Sehore'),
  ('Govt PG College Sehore', ARRAY['govt college', 'government college', 'pg college'], 'college', 23.1985, 77.0850, 'Sehore'),
  ('LNCT Bhopal', ARRAY['lnct', 'lakshmi narain'], 'college', 23.2584, 77.4020, 'Bhopal'),
  ('MANIT Bhopal', ARRAY['manit', 'maulana azad', 'nit bhopal'], 'college', 23.2074, 77.0966, 'Bhopal'),
  ('RGPV Bhopal', ARRAY['rgpv', 'rajiv gandhi university'], 'college', 23.2490, 77.4463, 'Bhopal'),
  
  -- Libraries
  ('Chanakya Library Sehore', ARRAY['chanakya', 'chanakya lib', 'chanakya library'], 'library', 23.1975, 77.1068, 'Sehore'),
  ('District Library Sehore', ARRAY['district library', 'govt library'], 'library', 23.1990, 77.0900, 'Sehore'),
  
  -- Hospitals
  ('District Hospital Sehore', ARRAY['govt hospital', 'district hospital', 'sehore hospital'], 'hospital', 23.2010, 77.0870, 'Sehore'),
  ('Bansal Hospital Sehore', ARRAY['bansal', 'bansal hospital'], 'hospital', 23.2020, 77.0920, 'Sehore'),
  
  -- Temples
  ('Salkanpur Temple', ARRAY['salkanpur', 'bijasan mata'], 'temple', 22.7261, 77.4934, 'Sehore'),
  
  -- Transport
  ('Sehore Bus Stand', ARRAY['bus stand', 'bus station', 'sehore bus'], 'transport', 23.2044, 77.0957, 'Sehore'),
  ('Sehore Railway Station', ARRAY['railway station', 'sehore station'], 'transport', 23.2124, 77.0780, 'Sehore'),
  ('Bhopal Junction Railway Station', ARRAY['bhopal station', 'bhopal junction'], 'transport', 23.2723, 77.3363, 'Bhopal'),
  ('Habibganj Railway Station', ARRAY['habibganj', 'rani kamlapati'], 'transport', 23.2373, 77.4317, 'Bhopal'),
  
  -- Areas in Sehore
  ('Englishpura', ARRAY['englishpura', 'english pura'], 'area', 23.2057, 77.0959, 'Sehore'),
  ('Chanakyapuri', ARRAY['chanakyapuri', 'chanakya puri'], 'area', 23.2035, 77.0996, 'Sehore'),
  ('Avadhpuri', ARRAY['avadhpuri', 'avadh puri'], 'area', 23.2050, 77.1040, 'Sehore'),
  ('Ganga Ashram', ARRAY['ganga ashram', 'gangashram'], 'area', 23.1980, 77.0820, 'Sehore'),
  ('Ichhapuram', ARRAY['ichhapuram'], 'area', 23.2100, 77.0900, 'Sehore'),
  
  -- Schools
  ('Kendriya Vidyalaya Sehore', ARRAY['kv', 'kendriya vidyalaya', 'kv sehore'], 'school', 23.2000, 77.0850, 'Sehore'),
  ('DAV School Sehore', ARRAY['dav', 'dav school'], 'school', 23.1990, 77.0870, 'Sehore'),
  
  -- Markets / Government
  ('Sehore Collectorate', ARRAY['collector office', 'collectorate'], 'government', 23.2000, 77.0840, 'Sehore'),
  ('Sehore Main Market', ARRAY['main market', 'bazar', 'market'], 'market', 23.2000, 77.0900, 'Sehore'),
  ('DB Mall Bhopal', ARRAY['db mall', 'db city'], 'market', 23.2337, 77.4304, 'Bhopal');


-- ============================================================
-- 3. HAVERSINE DISTANCE FUNCTION
-- ============================================================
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


-- ============================================================
-- 4. FIND LANDMARK BY SEARCH TEXT
-- ============================================================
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
    ORDER BY 
        CASE WHEN l.name ILIKE search_text || '%' THEN 0 ELSE 1 END
    LIMIT 1;
END;
$$ LANGUAGE plpgsql STABLE;


-- ============================================================
-- 5. SMART SEARCH RPC FUNCTION
-- ============================================================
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
        
        -- Distance from search point (NULL if no geo search)
        CASE 
            WHEN near_lat IS NOT NULL AND near_lng IS NOT NULL 
                 AND r.latitude IS NOT NULL AND r.longitude IS NOT NULL
            THEN ROUND(haversine_distance(near_lat, near_lng, r.latitude, r.longitude)::NUMERIC, 2)::DOUBLE PRECISION
            ELSE NULL
        END AS distance_km,
        
        -- Relevance score (0-100, higher = better)
        (
            -- Distance score (0-40 pts): closer = higher
            CASE 
                WHEN near_lat IS NOT NULL AND r.latitude IS NOT NULL 
                THEN GREATEST(0, 40 - (haversine_distance(near_lat, near_lng, r.latitude, r.longitude) * 8))
                ELSE 20
            END
            -- Rating score (0-25 pts)
            + COALESCE(r.average_rating, 0) * 5
            -- Price competitiveness (0-15 pts)
            + CASE 
                WHEN r.rent_monthly <= 3000 THEN 15
                WHEN r.rent_monthly <= 5000 THEN 12
                WHEN r.rent_monthly <= 8000 THEN 8
                ELSE 4
              END
            -- Listing quality (0-10 pts): photos + amenities
            + LEAST(10, COALESCE(array_length(r.images, 1), 0) * 2 + COALESCE(array_length(r.amenities, 1), 0))
            -- Recency boost (0-10 pts): newer = higher
            + GREATEST(0, 10 - EXTRACT(DAY FROM (NOW() - r.created_at)))
        )::DOUBLE PRECISION AS relevance_score

    FROM rooms_with_ratings r
    WHERE 
        -- Text search: title, address, landmark, AND nearby_places JSON
        (search_text IS NULL OR 
         r.title ILIKE '%' || search_text || '%' OR 
         r.address ILIKE '%' || search_text || '%' OR 
         r.landmark ILIKE '%' || search_text || '%' OR
         r.nearby_places::TEXT ILIKE '%' || search_text || '%')
        -- Standard filters
        AND (filter_type IS NULL OR r.room_type = filter_type)
        AND (filter_tenant IS NULL OR r.tenant_type = filter_tenant)
        AND (max_budget IS NULL OR r.rent_monthly <= max_budget)
        AND (filter_area IS NULL OR r.landmark = filter_area)
        AND (filter_city IS NULL OR r.address ILIKE '%' || filter_city || '%')
    
    ORDER BY relevance_score DESC
    LIMIT result_limit;
END;
$$ LANGUAGE plpgsql STABLE;
