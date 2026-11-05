import fs from 'fs'
import path from 'path'
import { BlogPost, FALLBACK_BLOG_POSTS } from '@/lib/blogs'
import { createClient } from '@supabase/supabase-js'

const BLOGS_DIR = path.join(process.cwd(), 'content', 'blogs')

// Read local blog JSON files stored in GitHub repository (content/blogs/*.json)
export function getLocalBlogPosts(): BlogPost[] {
    try {
        if (!fs.existsSync(BLOGS_DIR)) return []

        const files = fs.readdirSync(BLOGS_DIR).filter(f => f.endsWith('.json'))
        const posts: BlogPost[] = []

        for (const file of files) {
            try {
                const raw = fs.readFileSync(path.join(BLOGS_DIR, file), 'utf8')
                const parsed = JSON.parse(raw)
                if (parsed && parsed.slug) {
                    posts.push({
                        id: String(parsed.id || parsed.slug),
                        slug: String(parsed.slug),
                        title: String(parsed.title || 'Kanelijo Guide'),
                        excerpt: String(parsed.excerpt || ''),
                        content: String(parsed.content || ''),
                        coverImage: parsed.coverImage || parsed.cover_image || 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=1200',
                        category: parsed.category || 'Guides',
                        authorName: parsed.authorName || parsed.author_name || 'Kanelijo Editorial',
                        authorRole: parsed.authorRole || parsed.author_role || 'Student Welfare',
                        readTime: parsed.readTime || parsed.read_time || '2 min read',
                        viewsCount: Number(parsed.viewsCount || parsed.views_count) || 0,
                        publishedAt: parsed.publishedAt || parsed.published_at || new Date().toISOString(),
                        isFeatured: Boolean(parsed.isFeatured || parsed.is_featured),
                        tags: Array.isArray(parsed.tags) ? parsed.tags : []
                    })
                }
            } catch {
                // skip corrupted JSON
            }
        }

        // Sort newest published date first
        posts.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
        return posts
    } catch (err) {
        console.error('Error reading local blog posts:', err)
        return []
    }
}

export function getLocalBlogPostBySlug(slug: string): BlogPost | null {
    if (!slug) return null
    try {
        const cleanSlug = String(slug).trim().toLowerCase()
        const filePath = path.join(BLOGS_DIR, `${cleanSlug}.json`)
        if (!fs.existsSync(filePath)) return null

        const raw = fs.readFileSync(filePath, 'utf8')
        const parsed = JSON.parse(raw)
        return {
            id: String(parsed.id || parsed.slug),
            slug: String(parsed.slug),
            title: String(parsed.title || 'Kanelijo Guide'),
            excerpt: String(parsed.excerpt || ''),
            content: String(parsed.content || ''),
            coverImage: parsed.coverImage || parsed.cover_image || 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=1200',
            category: parsed.category || 'Guides',
            authorName: parsed.authorName || parsed.author_name || 'Kanelijo Editorial',
            authorRole: parsed.authorRole || parsed.author_role || 'Student Welfare',
            readTime: parsed.readTime || parsed.read_time || '2 min read',
            viewsCount: Number(parsed.viewsCount || parsed.views_count) || 0,
            publishedAt: parsed.publishedAt || parsed.published_at || new Date().toISOString(),
            isFeatured: Boolean(parsed.isFeatured || parsed.is_featured),
            tags: Array.isArray(parsed.tags) ? parsed.tags : []
        }
    } catch {
        return null
    }
}

// Fallback Supabase client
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
        publishedAt: row.published_at || row.created_at || new Date().toISOString(),
        isFeatured: Boolean(row.is_featured),
        tags: Array.isArray(row.tags) ? row.tags : []
    }
}

// Fetch all blog posts: Prioritize GitHub repository files (Zero DB queries!), fallback to Supabase
export async function getBlogPosts(): Promise<BlogPost[]> {
    // 1. Primary: Load directly from GitHub repository (content/blogs/*.json)
    const localPosts = getLocalBlogPosts()
    if (localPosts.length > 0) {
        return localPosts
    }

    // 2. Secondary: Fallback to Supabase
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

// Fetch single blog post by slug: Prioritize GitHub repository file, fallback to Supabase
export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
    if (!slug) return null

    // 1. Primary: Load from GitHub repository
    const localPost = getLocalBlogPostBySlug(slug)
    if (localPost) {
        return localPost
    }

    // 2. Secondary: Fallback to Supabase
    try {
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
    const localPosts = getLocalBlogPosts()
    if (localPosts.length > 0) {
        return localPosts.map(p => p.slug)
    }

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
