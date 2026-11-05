import fs from 'fs'
import path from 'path'
import { BlogPost, FALLBACK_BLOG_POSTS } from '@/lib/blogs'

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

// Fetch all blog posts directly from GitHub repository files (Zero Supabase DB usage)
export async function getBlogPosts(): Promise<BlogPost[]> {
    const localPosts = getLocalBlogPosts()
    if (localPosts.length > 0) {
        return localPosts
    }
    return FALLBACK_BLOG_POSTS
}

// Fetch single blog post by slug from GitHub repository file (Zero Supabase DB usage)
export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
    if (!slug) return null
    return getLocalBlogPostBySlug(slug)
}

// Get all slugs from GitHub repository files
export async function getAllBlogSlugs(): Promise<string[]> {
    const localPosts = getLocalBlogPosts()
    return localPosts.map(p => p.slug)
}
