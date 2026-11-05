import { createClient } from '@/utils/supabase/server'

export interface BlogPost {
    id?: string
    slug: string
    title: string
    excerpt: string
    content: string
    coverImage: string
    category: string
    authorName: string
    authorRole: string
    readTime: string
    viewsCount: number
    publishedAt: string
    isFeatured?: boolean
    tags?: string[]
}

// Built-in fallback posts ensuring zero downtime if database table is pending migration
export const FALLBACK_BLOG_POSTS: BlogPost[] = [
    {
        id: "1793850104122",
        slug: "how-to-get-your-full-pg-security-deposit-back-without-deductions",
        title: "How to Get Your Full PG Security Deposit Back Without Deductions",
        excerpt: "Discover essential insights on security deposit refund with practical tips for students and renters in Sehore and MP. Read in 2 minutes.",
        coverImage: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=1200",
        category: "Guides",
        authorName: "Kanelijo Legal & Housing",
        authorRole: "Tenant Advocate",
        publishedAt: "2026-11-05",
        readTime: "2 min read",
        viewsCount: 0,
        isFeatured: false,
        tags: ["security deposit refund","pg deposit rules in India","landlord deposit issues","rental deposit"],
        content: `
## Why SECURITY DEPOSIT REFUND Matters in 2026

For college students moving away from home, figuring out accommodations, expenses, and daily routines can feel overwhelming. Staying informed about security deposit refund, pg deposit rules in India, landlord deposit issues, rental deposit helps you avoid unnecessary stress and save money every semester.

Here are the key factors every student should keep in mind:

### 1. Plan Ahead and Verify Details
- Never rely on verbal promises from local brokers or intermediaries.
- Double-check key amenities such as water supply, Wi-Fi speed, and electricity backup before paying an advance.
- Inspect the distance to your college or coaching institute during peak morning hours.

### 2. Prioritize Security and Transparent Agreements
- Ensure rent receipts and deposit conditions are explicitly documented.
- Check security features including main gate curfews, CCTV coverage, and safe neighborhood lighting.
- Keep emergency contacts and student community helpline numbers handy.

### 3. Leverage Student-First Platforms
Instead of spending days wandering local lanes or paying steep broker commissions, use platforms like **Kanelijo** to find verified rooms, hostels, and quiet AC study libraries in Sehore with zero brokerage. You can also earn extra income through the **Kanelijo Referral Program (KRP)** by helping peers find verified listings.
        `
    },
    {
        id: '1',
        slug: 'introducing-kanelijo-referral-program',
        title: 'Earn Extra Income: Introducing the Kanelijo Referral Program (KRP)',
        excerpt: 'Learn how students and locals can earn direct cash payouts up to ₹100 per verified property listing on Kanelijo with zero hassle.',
        coverImage: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=1200',
        category: 'Announcements',
        authorName: 'Kanelijo Founder Team',
        authorRole: 'Community Lead',
        publishedAt: '2026-07-28',
        readTime: '3 min read',
        viewsCount: 584,
        isFeatured: true,
        tags: ['referral', 'earn money', 'student income', 'sehore'],
        content: `
## Help Your Peers and Get Paid

We are thrilled to launch the **Kanelijo Referral Program (KRP)**! At Kanelijo, our goal is to build a student-first housing ecosystem that completely eliminates the middleman, high brokerage charges, and misleading listings.

Now, you can be a key part of this mission and earn direct pocket money while doing it.

### How the Referral Program Works

If you are a student, local resident, or agent, you can help us list real properties:
1. Log in to Kanelijo and open the **Referral Program** from your dashboard.
2. Complete your payout details (UPI ID, PhonePe number, or Bank details).
3. Submit a new room listing with the real landlord's name and contact number.
4. Our team manually calls and verifies the landlord and room listing.
5. Once verified, the room goes live on the platform and cash is credited to your wallet instantly!

### Payout Milestones Ladder
We pay progressively based on your verified listings count:
- **1st Verified Listing**: Earn ₹5
- **2nd Verified Listing**: Earn ₹10 total (Withdraw ₹5 instantly!)
- **3rd Verified Listing**: Earn ₹12 total
- **5th Verified Listing**: Earn ₹25 total
- **10th Verified Listing**: Earn ₹100 total

Our admin team reviews pending rooms manually within 24 hours to approve or release payouts. Join the program today!
        `
    },
    {
        id: '2',
        slug: 'find-verified-rooms-sehore-zero-brokerage',
        title: 'How to Find Verified Rooms & PGs in Sehore with Zero Brokerage',
        excerpt: 'Moving to Sehore for college? Here is a comprehensive guide to finding verified rooms, student hostels, and premium libraries without paying commission.',
        coverImage: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=1200',
        category: 'Guides',
        authorName: 'Kanelijo Editorial',
        authorRole: 'Student Welfare',
        publishedAt: '2026-07-25',
        readTime: '5 min read',
        viewsCount: 892,
        isFeatured: false,
        tags: ['rooms in sehore', 'pg accommodation', 'zero brokerage', 'colleges'],
        content: `
## The Student Housing Dilemma in Sehore

Every academic year, thousands of students migrate to Sehore for coaching, colleges, and university studies. Unfortunately, they are met with local brokers demanding heavy brokerages, hidden maintenance fees, and room conditions that look nothing like the photos.

At **Kanelijo**, we are solving this problem by verifying every room and putting you in direct contact with the owner.

### 3 Tips to Spot the Perfect Room

1. **Verify the Distance to College**: Always check if the property is within walking or cycling distance. Look at landmarks.
2. **Review Amenities**: Make sure key utilities like water filters, high-speed Wi-Fi, electricity back-up, and laundry are clearly listed.
3. **Say No to Brokerage**: Use platforms like Kanelijo where owner phone numbers are accessible directly so you don't pay 15 days' or 1 month's rent to brokers.

### Best Libraries to Study in Sehore
Finding a quiet study zone is crucial. Check out the **Libraries** category on our homepage to locate study spaces with individual desks, proper light, charging points, and quiet zones in Sehore.
        `
    },
    {
        id: '3',
        slug: 'list-property-on-kanelijo-using-whatsapp',
        title: 'How to List Your Room on Kanelijo Using WhatsApp Instantly',
        excerpt: 'Property owners and referrers can now list their accommodations automatically via our smart WhatsApp chatbot. Learn how it works step-by-step.',
        coverImage: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200',
        category: 'Technology',
        authorName: 'Kanelijo Tech Team',
        authorRole: 'Engineering Lead',
        publishedAt: '2026-07-20',
        readTime: '4 min read',
        viewsCount: 429,
        isFeatured: false,
        tags: ['whatsapp bot', 'harry', 'easy listing', 'landlord'],
        content: `
## Next-Gen Listing: No App Required

Did you know you don't even need to fill out a website form to put your room on Kanelijo? We have built a custom **WhatsApp Listing Bot (Harry)** that lets you register and publish properties in less than 2 minutes.

### Step-by-Step WhatsApp Listing Guide

1. **Say Hi to the Bot**: Save our official business number (+91 9179960232) and send "Hi".
2. **Send Property Details**: Answer simple automated questions about rent, location, and tenant types.
3. **Upload Room Photos**: Send photos of the rooms directly in the chat.
4. **Get Instant Verification**: Once submitted, our team reviews the property coordinates and makes it live to thousands of searching students.

No passwords, no complicated logins — just pure convenience for local homeowners.
        `
    }
]

// Normalize database row to unified BlogPost model
function mapDbRowToBlogPost(row: any): BlogPost {
    return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        excerpt: row.excerpt,
        content: row.content,
        coverImage: row.cover_image,
        category: row.category || 'Guides',
        authorName: row.author_name || 'Kanelijo Editorial',
        authorRole: row.author_role || 'Student Welfare',
        readTime: row.read_time || '4 min read',
        viewsCount: row.views_count || 0,
        publishedAt: row.published_at,
        isFeatured: row.is_featured || false,
        tags: row.tags || []
    }
}

// Fetch all blog posts dynamically from Supabase
export async function getBlogPosts(): Promise<BlogPost[]> {
    try {
        const supabase = createClient()
        const { data, error } = await supabase
            .from('blogs')
            .select('*')
            .order('published_at', { ascending: false })

        if (error || !data || data.length === 0) {
            return FALLBACK_BLOG_POSTS
        }

        return data.map(mapDbRowToBlogPost)
    } catch {
        return FALLBACK_BLOG_POSTS
    }
}

// Fetch single blog post by slug
export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
    try {
        const supabase = createClient()
        const { data, error } = await supabase
            .from('blogs')
            .select('*')
            .eq('slug', slug)
            .single()

        if (error || !data) {
            const fallback = FALLBACK_BLOG_POSTS.find(p => p.slug === slug)
            return fallback || null
        }

        return mapDbRowToBlogPost(data)
    } catch {
        const fallback = FALLBACK_BLOG_POSTS.find(p => p.slug === slug)
        return fallback || null
    }
}

// Get all slugs for static generation or sitemap
export async function getAllBlogSlugs(): Promise<string[]> {
    try {
        const supabase = createClient()
        const { data } = await supabase
            .from('blogs')
            .select('slug')

        if (data && data.length > 0) {
            return data.map((d: any) => d.slug)
        }
    } catch {
        // ignore
    }
    return FALLBACK_BLOG_POSTS.map(p => p.slug)
}
