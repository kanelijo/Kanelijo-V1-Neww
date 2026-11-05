-- ============================================================
-- KANELIJO BLOGS & ANALYTICS SCHEMA
-- Dynamic CMS for Blog Posts + Real-Time Reading Analytics
-- ============================================================

-- 1. Create blogs table
CREATE TABLE IF NOT EXISTS public.blogs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    cover_image TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Guides',
    author_name TEXT NOT NULL DEFAULT 'Kanelijo Editorial',
    author_role TEXT NOT NULL DEFAULT 'Student Welfare',
    read_time TEXT NOT NULL DEFAULT '4 min read',
    is_featured BOOLEAN DEFAULT false,
    views_count INTEGER DEFAULT 0,
    tags TEXT[] DEFAULT '{}',
    published_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index on slug and category for fast lookups
CREATE INDEX IF NOT EXISTS idx_blogs_slug ON public.blogs (slug);
CREATE INDEX IF NOT EXISTS idx_blogs_category ON public.blogs (category);
CREATE INDEX IF NOT EXISTS idx_blogs_published_at ON public.blogs (published_at DESC);

-- 2. Create blog_views table for deep reader insights & statistics
CREATE TABLE IF NOT EXISTS public.blog_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    blog_slug TEXT NOT NULL,
    visitor_session_id TEXT,
    scroll_depth INTEGER DEFAULT 0, -- 25, 50, 75, 100 percentage read
    time_spent_seconds INTEGER DEFAULT 0,
    referrer TEXT,
    user_agent TEXT,
    city TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_blog_views_slug ON public.blog_views (blog_slug);
CREATE INDEX IF NOT EXISTS idx_blog_views_created_at ON public.blog_views (created_at DESC);

-- 3. Atomic RPC function to increment views count safely
CREATE OR REPLACE FUNCTION public.increment_blog_view(post_slug TEXT)
RETURNS void AS $$
BEGIN
    UPDATE public.blogs
    SET views_count = views_count + 1
    WHERE slug = post_slug;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_views ENABLE ROW LEVEL SECURITY;

-- Everyone can read published blogs
CREATE POLICY "Public blogs are viewable by everyone"
    ON public.blogs FOR SELECT
    USING (true);

-- Anyone can insert anonymous view telemetry
CREATE POLICY "Public can log blog views"
    ON public.blog_views FOR INSERT
    WITH CHECK (true);

-- Service role / Admin has full control
CREATE POLICY "Admin full access to blogs"
    ON public.blogs FOR ALL
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');

-- 5. SEED INITIAL DYNAMIC ARTICLES (Replace previous hardcoded data)
INSERT INTO public.blogs (slug, title, excerpt, content, cover_image, category, author_name, author_role, read_time, is_featured, views_count, tags, published_at)
VALUES
(
    'introducing-kanelijo-referral-program',
    'Earn Extra Income: Introducing the Kanelijo Referral Program (KRP)',
    'Learn how students and locals can earn direct cash payouts up to ₹100 per verified property listing on Kanelijo with zero hassle.',
    '## Help Your Peers and Get Paid

We are thrilled to launch the **Kanelijo Referral Program (KRP)**! At Kanelijo, our goal is to build a student-first housing ecosystem that completely eliminates the middleman, high brokerage charges, and misleading listings.

Now, you can be a key part of this mission and earn direct pocket money while doing it.

### How the Referral Program Works

If you are a student, local resident, or agent, you can help us list real properties. When you list a property:
1. Log in to Kanelijo and open the **Referral Program** from your dashboard.
2. Complete your payout details (UPI ID, PhonePe number, or Bank details).
3. Submit a new room listing with the real landlord''s name and contact number.
4. Our team manually calls and verifies the landlord and room listing.
5. Once verified, the room goes live on the platform and cash is credited to your wallet instantly!

### Payout Milestones Ladder
We pay progressively based on your verified listings count:
- **1st Verified Listing**: Earn ₹5
- **2nd Verified Listing**: Earn ₹10 total (Withdraw ₹5 instantly!)
- **3rd Verified Listing**: Earn ₹12 total
- **5th Verified Listing**: Earn ₹25 total
- **10th Verified Listing**: Earn ₹100 total

Our admin team reviews pending rooms manually within 24 hours to approve or release payouts. Join the program today!',
    'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=1200',
    'Announcements',
    'Kanelijo Founder Team',
    'Community Lead',
    '3 min read',
    true,
    584,
    ARRAY['referral', 'earn money', 'student income', 'sehore'],
    NOW() - INTERVAL '3 days'
),
(
    'find-verified-rooms-sehore-zero-brokerage',
    'How to Find Verified Rooms & PGs in Sehore with Zero Brokerage',
    'Moving to Sehore for college? Here is a comprehensive guide to finding verified rooms, student hostels, and premium libraries without paying commission.',
    '## The Student Housing Dilemma in Sehore

Every academic year, thousands of students migrate to Sehore for coaching, colleges, and university studies. Unfortunately, they are met with local brokers demanding heavy brokerages, hidden maintenance fees, and room conditions that look nothing like the photos.

At **Kanelijo**, we are solving this problem by verifying every room and putting you in direct contact with the owner.

### 3 Tips to Spot the Perfect Room

1. **Verify the Distance to College**: Always check if the property is within walking or cycling distance. Look at landmarks.
2. **Review Amenities**: Make sure key utilities like water filters, high-speed Wi-Fi, electricity back-up, and laundry are clearly listed.
3. **Say No to Brokerage**: Use platforms like Kanelijo where owner phone numbers are accessible directly so you don''t pay 15 days'' or 1 month''s rent to brokers.

### Best Libraries to Study in Sehore
Finding a quiet study zone is crucial. Check out the **Libraries** category on our homepage to locate study spaces with individual desks, proper light, charging points, and quiet zones in Sehore.',
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=1200',
    'Guides',
    'Kanelijo Editorial',
    'Student Welfare',
    '5 min read',
    false,
    892,
    ARRAY['rooms in sehore', 'pg accommodation', 'zero brokerage', 'colleges'],
    NOW() - INTERVAL '7 days'
),
(
    'list-property-on-kanelijo-using-whatsapp',
    'How to List Your Room on Kanelijo Using WhatsApp Instantly',
    'Property owners and referrers can now list their accommodations automatically via our smart WhatsApp chatbot. Learn how it works step-by-step.',
    '## Next-Gen Listing: No App Required

Did you know you don''t even need to fill out a website form to put your room on Kanelijo? We have built a custom **WhatsApp Listing Bot (Harry)** that lets you register and publish properties in less than 2 minutes.

### Step-by-Step WhatsApp Listing Guide

1. **Say Hi to the Bot**: Save our official business number (+91 9179960232) and send "Hi".
2. **Send Property Details**: Answer simple automated questions about rent, location, and tenant types.
3. **Upload Room Photos**: Send photos of the rooms directly in the chat.
4. **Get Instant Verification**: Once submitted, our team reviews the property coordinates and makes it live to thousands of searching students.

No passwords, no complicated logins — just pure convenience for local homeowners.',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200',
    'Technology',
    'Kanelijo Tech Team',
    'Engineering Lead',
    '4 min read',
    false,
    429,
    ARRAY['whatsapp bot', 'harry', 'easy listing', 'landlord'],
    NOW() - INTERVAL '12 days'
)
ON CONFLICT (slug) DO NOTHING;
