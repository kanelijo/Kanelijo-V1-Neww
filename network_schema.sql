-- BUILD TEAM (Founders Hub) SQL SCHEMA
-- Run this in Supabase SQL Editor

-- 1. Network Profiles Table
CREATE TABLE IF NOT EXISTS public.network_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    role_category TEXT NOT NULL,
    bio TEXT NOT NULL,
    looking_for TEXT,
    skills TEXT[] DEFAULT '{}',
    linkedin_url TEXT,
    portfolio_url TEXT,
    instagram_handle TEXT,
    youtube_url TEXT,
    whatsapp_number TEXT,
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_network_profile UNIQUE(user_id)
);

-- 2. Network Messages Table
CREATE TABLE IF NOT EXISTS public.network_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    receiver_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_meeting_invite BOOLEAN DEFAULT false,
    meeting_date TEXT,
    meeting_time TEXT,
    meeting_location TEXT,
    meeting_status TEXT DEFAULT 'pending',
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Row Level Security
ALTER TABLE public.network_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.network_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Active network profiles are publicly viewable" ON public.network_profiles;
DROP POLICY IF EXISTS "Users can insert their own network profile" ON public.network_profiles;
DROP POLICY IF EXISTS "Users can update own network profile" ON public.network_profiles;
DROP POLICY IF EXISTS "Users can view their own messages" ON public.network_messages;
DROP POLICY IF EXISTS "Users can insert messages" ON public.network_messages;
DROP POLICY IF EXISTS "Users can update their received messages" ON public.network_messages;

CREATE POLICY "Active network profiles are publicly viewable"
ON public.network_profiles FOR SELECT USING (is_active = true);

CREATE POLICY "Users can insert their own network profile"
ON public.network_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own network profile"
ON public.network_profiles FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own messages"
ON public.network_messages FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can insert messages"
ON public.network_messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update their received messages"
ON public.network_messages FOR UPDATE
USING (auth.uid() = receiver_id OR auth.uid() = sender_id);

-- Enable Realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.network_messages;
