-- ============================================================
-- KANELIJO WEBSITE INSIGHTS SCHEMA
-- Captures visitor traffic, peak times, referrers, UTM tags,
-- Vercel/IP cities, and device breakdowns across all routes.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.website_visits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    path TEXT NOT NULL,
    visitor_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    referrer TEXT,
    referrer_host TEXT,
    source_channel TEXT NOT NULL DEFAULT 'Direct',
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    city TEXT,
    region TEXT,
    country TEXT,
    device_type TEXT NOT NULL DEFAULT 'Desktop',
    browser TEXT,
    os TEXT,
    screen_width INTEGER,
    is_bot BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_website_visits_created_at ON public.website_visits (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_website_visits_path ON public.website_visits (path);
CREATE INDEX IF NOT EXISTS idx_website_visits_source ON public.website_visits (source_channel);
CREATE INDEX IF NOT EXISTS idx_website_visits_city ON public.website_visits (city);
CREATE INDEX IF NOT EXISTS idx_website_visits_visitor ON public.website_visits (visitor_id);
CREATE INDEX IF NOT EXISTS idx_website_visits_session ON public.website_visits (session_id);

ALTER TABLE public.website_visits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can log website visits" ON public.website_visits;
CREATE POLICY "Public can log website visits"
    ON public.website_visits FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can manage website visits" ON public.website_visits;
CREATE POLICY "Service role can manage website visits"
    ON public.website_visits FOR ALL
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');
