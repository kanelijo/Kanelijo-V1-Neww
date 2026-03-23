-- KANELIJO V1.5 EXPANSION SCHEMA
-- Run this securely in the Supabase SQL Editor 

-- 1. LIBRARIES TABLE
CREATE TABLE public.libraries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    monthly_fee NUMERIC NOT NULL,
    seating_capacity INTEGER,
    amenities TEXT[] DEFAULT '{}',
    address TEXT NOT NULL,
    landmark TEXT,
    latitude FLOAT8,
    longitude FLOAT8,
    images TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Protect Libraries with Row Level Security (RLS)
ALTER TABLE public.libraries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Libraries are viewable by everyone." ON public.libraries FOR SELECT USING (true);
CREATE POLICY "Users can create their own libraries." ON public.libraries FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Users can update their own libraries." ON public.libraries FOR UPDATE USING (auth.uid() = owner_id);

-- 2. SHOPS TABLE (Tiffins, Bookstores, Groceries, Laundry)
CREATE TABLE public.shops (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    shop_type TEXT NOT NULL, -- e.g., 'tiffin', 'bookstore', 'grocery'
    price_range TEXT, -- e.g., '₹2000 - ₹3000/mo'
    address TEXT NOT NULL,
    landmark TEXT,
    latitude FLOAT8,
    longitude FLOAT8,
    images TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Protect Shops with RLS
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Shops are viewable by everyone." ON public.shops FOR SELECT USING (true);
CREATE POLICY "Users can create their own shops." ON public.shops FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Users can update their own shops." ON public.shops FOR UPDATE USING (auth.uid() = owner_id);

-- 3. JOBS TABLE (Part-time student gigs, Tutoring)
CREATE TABLE public.jobs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    employer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    job_type TEXT NOT NULL, -- e.g., 'part-time', 'tutoring'
    salary_info TEXT, -- e.g., '₹300/hour' or 'Unpaid'
    contact_email TEXT,
    contact_phone TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Protect Jobs with RLS
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Jobs are viewable by everyone." ON public.jobs FOR SELECT USING (true);
CREATE POLICY "Users can create their own job listings." ON public.jobs FOR INSERT WITH CHECK (auth.uid() = employer_id);
CREATE POLICY "Users can update their own job listings." ON public.jobs FOR UPDATE USING (auth.uid() = employer_id);
