-- Kanelijo Smart Search: Haversine + Smart Search RPC
-- Works for ANY city, ANY place — uses Mapbox geocoding on frontend
-- Run this in Supabase SQL Editor

-- ============================================================
-- 1. HAVERSINE DISTANCE FUNCTION (km)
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
-- 2. SMART SEARCH RPC FUNCTION
-- Accepts optional lat/lng for geo-distance sorting
-- Searches title, address, landmark AND nearby_places JSON
-- Returns rooms sorted by relevance score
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
                THEN GREATEST(0, 40 - (haversine_distance(near_lat, near_lng, r.latitude, r.longitude) * 4))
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
            -- Recency boost (0-10 pts)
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
