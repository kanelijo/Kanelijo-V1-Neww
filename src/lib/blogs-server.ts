import fs from 'fs'
import path from 'path'
import {
    BlogPost,
    FALLBACK_BLOG_POSTS,
    isPublishedPublicBlogPost,
    resolveBlogLastModified,
} from '@/lib/blogs'

const BLOGS_DIR = path.join(process.cwd(), 'content', 'blogs')

function normalizeBlogRecord(parsed: any): BlogPost | null {
    if (!parsed || typeof parsed.slug !== 'string') return null
    const cleanSlug = parsed.slug.trim().replace(/^\/+|\/+$/g, '')
    if (!cleanSlug) return null

    if (!isPublishedPublicBlogPost({ ...parsed, slug: cleanSlug })) {
        return null
    }

    const updatedRaw =
        parsed.updatedAt ||
        parsed.updated_at ||
        parsed.modifiedAt ||
        parsed.lastModified ||
        undefined

    const publishedRaw = parsed.publishedAt || parsed.published_at || new Date().toISOString()

    return {
        id: String(parsed.id || cleanSlug),
        slug: cleanSlug,
        title: String(parsed.title || 'Kanelijo Guide'),
        excerpt: String(parsed.excerpt || ''),
        content: String(parsed.content || ''),
        coverImage:
            parsed.coverImage ||
            parsed.cover_image ||
            'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=1200',
        category: parsed.category || 'Guides',
        authorName: parsed.authorName || parsed.author_name || 'Kanelijo Editorial',
        authorRole: parsed.authorRole || parsed.author_role || 'Student Welfare',
        readTime: parsed.readTime || parsed.read_time || '2 min read',
        viewsCount: Number(parsed.viewsCount || parsed.views_count) || 0,
        publishedAt: String(publishedRaw),
        updatedAt: typeof updatedRaw === 'string' && updatedRaw.trim() ? updatedRaw.trim() : undefined,
        status: typeof parsed.status === 'string' ? parsed.status : undefined,
        draft: typeof parsed.draft === 'boolean' ? parsed.draft : undefined,
        isDraft: typeof parsed.isDraft === 'boolean' ? parsed.isDraft : undefined,
        published: typeof parsed.published === 'boolean' ? parsed.published : undefined,
        isPublished: typeof parsed.isPublished === 'boolean' ? parsed.isPublished : undefined,
        visibility: typeof parsed.visibility === 'string' ? parsed.visibility : undefined,
        isFeatured: Boolean(parsed.isFeatured || parsed.is_featured),
        tags: Array.isArray(parsed.tags) ? parsed.tags : [],
    }
}

// Read published, public local blog JSON files stored in repository (content/blogs/*.json)
export function getLocalBlogPosts(): BlogPost[] {
    try {
        if (!fs.existsSync(BLOGS_DIR)) return []

        const files = fs.readdirSync(BLOGS_DIR).filter(f => f.endsWith('.json'))
        const bySlug = new Map<string, BlogPost>()

        for (const file of files) {
            try {
                const raw = fs.readFileSync(path.join(BLOGS_DIR, file), 'utf8')
                const parsed = JSON.parse(raw)
                const post = normalizeBlogRecord(parsed)
                if (!post) continue

                const dedupeKey = post.slug.toLowerCase()
                const existing = bySlug.get(dedupeKey)
                if (!existing) {
                    bySlug.set(dedupeKey, post)
                } else {
                    const existingTime = resolveBlogLastModified(existing)?.getTime() || 0
                    const nextTime = resolveBlogLastModified(post)?.getTime() || 0
                    if (nextTime >= existingTime) {
                        bySlug.set(dedupeKey, post)
                    }
                }
            } catch {
                // skip corrupted JSON
            }
        }

        const posts = Array.from(bySlug.values())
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
        const cleanSlug = String(slug).trim().replace(/^\/+|\/+$/g, '').toLowerCase()
        if (!cleanSlug) return null

        const directFilePath = path.join(BLOGS_DIR, `${cleanSlug}.json`)
        if (fs.existsSync(directFilePath)) {
            const raw = fs.readFileSync(directFilePath, 'utf8')
            const parsed = JSON.parse(raw)
            const post = normalizeBlogRecord(parsed)
            if (post && post.slug.toLowerCase() === cleanSlug) {
                return post
            }
        }

        // Fallback scan in case filename differs from slug field
        return getLocalBlogPosts().find(p => p.slug.toLowerCase() === cleanSlug) || null
    } catch {
        return null
    }
}

// Fetch all published, public blog posts directly from repository files (exact source used by /blog)
export async function getBlogPosts(): Promise<BlogPost[]> {
    const localPosts = getLocalBlogPosts()
    if (localPosts.length > 0) {
        return localPosts
    }
    return FALLBACK_BLOG_POSTS.filter(isPublishedPublicBlogPost)
}

// Fetch single published, public blog post by slug
export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
    if (!slug) return null
    return getLocalBlogPostBySlug(slug)
}

// Get all published, public slugs
export async function getAllBlogSlugs(): Promise<string[]> {
    const localPosts = getLocalBlogPosts()
    return localPosts.map(p => p.slug)
}
