-- Create an enum for education service categories
CREATE TYPE education_category AS ENUM ('library', 'coaching', 'school', 'stationary', 'shop');

-- Create the education_services table
CREATE TABLE public.education_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    owner_id UUID REFERENCES auth.users(id) NOT NULL,
    category education_category NOT NULL,
    
    -- Common Fields
    name TEXT NOT NULL,
    description TEXT,
    contact_number TEXT NOT NULL,
    whatsapp_number TEXT,
    address TEXT NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    timings TEXT,
    services_tags TEXT[], -- array of amenities/services
    
    -- Socials & Security
    instagram_handle TEXT,
    youtube_handle TEXT,
    has_cctv BOOLEAN DEFAULT false,
    
    -- Category-Specific JSONB Field
    -- This will hold specific fields like: seating_capacity, target_exams, board_affiliation, book_catalog, etc.
    specific_details JSONB DEFAULT '{}'::jsonb,
    
    -- Media
    images TEXT[], -- array of image URLs
    
    -- Status
    status TEXT DEFAULT 'pending' CHECK (status IN ('active', 'pending', 'rejected'))
);

-- Row Level Security
ALTER TABLE public.education_services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Education services are viewable by everyone." 
ON public.education_services FOR SELECT 
USING (status = 'active');

CREATE POLICY "Users can view their own education services regardless of status." 
ON public.education_services FOR SELECT 
USING (auth.uid() = owner_id);

CREATE POLICY "Users can create their own education services." 
ON public.education_services FOR INSERT 
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own education services." 
ON public.education_services FOR UPDATE 
USING (auth.uid() = owner_id);

-- Optional: Create a function/trigger to auto-update the 'updated_at' column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_education_services_updated_at
BEFORE UPDATE ON public.education_services
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
