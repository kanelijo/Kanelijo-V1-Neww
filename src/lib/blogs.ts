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
    updatedAt?: string
    status?: string
    draft?: boolean
    isDraft?: boolean
    published?: boolean
    isPublished?: boolean
    visibility?: string
    isFeatured?: boolean
    tags?: string[]
}

export function isPublishedPublicBlogPost(post: Partial<BlogPost> & Record<string, any>): boolean {
    if (!post || typeof post.slug !== 'string' || !post.slug.trim()) return false
    if (post.draft === true || post.isDraft === true) return false
    if (post.published === false || post.isPublished === false) return false

    if (typeof post.status === 'string') {
        const normalized = post.status.trim().toLowerCase()
        if (normalized && normalized !== 'published' && normalized !== 'public') {
            return false
        }
    }

    if (typeof post.visibility === 'string') {
        const normalized = post.visibility.trim().toLowerCase()
        if (normalized && normalized !== 'public') {
            return false
        }
    }

    return true
}

export function resolveBlogLastModified(post: { updatedAt?: string; updated_at?: string; publishedAt?: string; published_at?: string }): Date | undefined {
    const candidates = [post.updatedAt, post.updated_at, post.publishedAt, post.published_at]
    for (const raw of candidates) {
        if (typeof raw === 'string' && raw.trim()) {
            const parsed = new Date(raw)
            if (!Number.isNaN(parsed.getTime())) {
                return parsed
            }
        }
    }
    return undefined
}

// Minimal fallback
export const FALLBACK_BLOG_POSTS: BlogPost[] = []

// Human-readable relative timestamp helper ("Just now", "1 minute ago", "X minutes ago", "1 hour ago", "X hours ago", "Yesterday", "2 days ago", "X days ago")
export function formatTimeAgo(dateString?: string): string {
    if (!dateString) return 'Just now'
    try {
        const date = new Date(dateString)
        if (Number.isNaN(date.getTime())) return 'Recently'

        const now = new Date()
        const diffMs = now.getTime() - date.getTime()
        
        // Treat slight clock skew or under 45 seconds as Just now
        if (diffMs < 45000) return 'Just now'
        
        const diffSeconds = Math.floor(diffMs / 1000)
        const diffMinutes = Math.floor(diffSeconds / 60)
        const diffHours = Math.floor(diffMinutes / 60)
        const diffDays = Math.floor(diffHours / 24)

        if (diffMinutes <= 1) return '1 minute ago'
        if (diffMinutes < 60) return `${diffMinutes} minutes ago`
        if (diffHours === 1) return '1 hour ago'
        if (diffHours < 24) return `${diffHours} hours ago`
        if (diffDays === 1) return 'Yesterday'
        if (diffDays < 30) return `${diffDays} days ago`

        if (diffDays < 365) {
            const diffMonths = Math.min(11, Math.floor(diffDays / 30))
            return diffMonths <= 1 ? '1 month ago' : `${diffMonths} months ago`
        }

        const diffYears = Math.floor(diffDays / 365)
        return diffYears === 1 ? '1 year ago' : `${diffYears} years ago`
    } catch {
        return 'Recently'
    }
}

// Formatted full timestamp in Indian Standard Time (IST)
export function formatFullDateTime(dateString?: string): string {
    if (!dateString) return 'Recently published'
    try {
        const date = new Date(dateString)
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
            timeZone: 'Asia/Kolkata'
        })
    } catch {
        return 'Recently published'
    }
}

// Check if a post was published within the last 48 hours
export function isRecentPost(dateString?: string, hoursThreshold: number = 48): boolean {
    if (!dateString) return false
    try {
        const date = new Date(dateString)
        const now = new Date()
        const diffMs = now.getTime() - date.getTime()
        const diffHours = diffMs / (1000 * 60 * 60)
        return diffHours >= 0 && diffHours <= hoursThreshold
    } catch {
        return false
    }
}
