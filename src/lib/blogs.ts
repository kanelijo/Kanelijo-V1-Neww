import { createClient } from '@supabase/supabase-js'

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

// Minimal fallback
export const FALLBACK_BLOG_POSTS: BlogPost[] = []

// Singleton pure public Supabase client (Zero cookies, zero SSR headers - immune to DynamicServerError)
function getSupabaseClient() {
    const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://sybyxiwwdxqpspxsuniq.supabase.co').replace(/\/+$/, '')
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || ''
    
    return createClient(url, key, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
        }
    })
}

// Normalize database row to unified BlogPost model with bulletproof null-safety
function mapDbRowToBlogPost(row: any): BlogPost {
    const rawAuthor = row.author_name || 'Kanelijo Editorial'
    return {
        id: String(row.id || ''),
        slug: String(row.slug || ''),
        title: String(row.title || 'Kanelijo Student Guide'),
        excerpt: String(row.excerpt || ''),
        content: String(row.content || ''),
        coverImage: row.cover_image || 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=1200',
        category: row.category || 'Guides',
        authorName: rawAuthor,
        authorRole: row.author_role || 'Student Welfare',
        readTime: row.read_time || '2 min read',
        viewsCount: Number(row.views_count) || 0,
        publishedAt: row.published_at || new Date().toISOString(),
        isFeatured: Boolean(row.is_featured),
        tags: Array.isArray(row.tags) ? row.tags : []
    }
}

// Fetch all blog posts dynamically from Supabase
export async function getBlogPosts(): Promise<BlogPost[]> {
    try {
        const supabase = getSupabaseClient()
        const { data, error } = await supabase
            .from('blogs')
            .select('*')
            .order('published_at', { ascending: false })

        if (error || !data || data.length === 0) {
            return FALLBACK_BLOG_POSTS
        }

        return data.map(mapDbRowToBlogPost)
    } catch (err) {
        console.error('Error in getBlogPosts:', err)
        return FALLBACK_BLOG_POSTS
    }
}

// Fetch single blog post by slug dynamically from Supabase
export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
    try {
        if (!slug) return null
        const cleanSlug = String(slug).trim().toLowerCase()
        const supabase = getSupabaseClient()

        const { data, error } = await supabase
            .from('blogs')
            .select('*')
            .eq('slug', cleanSlug)
            .maybeSingle()

        if (error || !data) {
            return null
        }

        return mapDbRowToBlogPost(data)
    } catch (err) {
        console.error(`Error in getBlogPostBySlug for ${slug}:`, err)
        return null
    }
}

// Get all slugs
export async function getAllBlogSlugs(): Promise<string[]> {
    try {
        const supabase = getSupabaseClient()
        const { data } = await supabase
            .from('blogs')
            .select('slug')

        if (data && data.length > 0) {
            return data.map((d: any) => String(d.slug))
        }
    } catch {
        // ignore
    }
    return []
}
