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

// Minimal emergency fallback in case Supabase connection is unreachable
export const FALLBACK_BLOG_POSTS: BlogPost[] = []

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

// Fetch single blog post by slug dynamically from Supabase
export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
    try {
        const supabase = createClient()
        const { data, error } = await supabase
            .from('blogs')
            .select('*')
            .eq('slug', slug)
            .single()

        if (error || !data) {
            return null
        }

        return mapDbRowToBlogPost(data)
    } catch {
        return null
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
    return []
}
