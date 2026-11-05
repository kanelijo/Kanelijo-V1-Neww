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

// Human-readable relative timestamp helper ("Just now", "1 minute ago", "X minutes ago", "1 hour ago", "X hours ago", "Yesterday", "2 days ago", "X days ago")
export function formatTimeAgo(dateString?: string): string {
    if (!dateString) return 'Just now'
    try {
        const date = new Date(dateString)
        const now = new Date()
        const diffMs = now.getTime() - date.getTime()
        
        // Treat slight clock skew or under 45 seconds as Just now
        if (diffMs < 45000) return 'Just now'
        
        const diffSeconds = Math.floor(diffMs / 1000)
        const diffMinutes = Math.floor(diffSeconds / 60)
        const diffHours = Math.floor(diffMinutes / 60)
        const diffDays = Math.floor(diffHours / 24)
        const diffMonths = Math.floor(diffDays / 30)
        const diffYears = Math.floor(diffDays / 365)

        if (diffMinutes <= 1) return '1 minute ago'
        if (diffMinutes < 60) return `${diffMinutes} minutes ago`
        if (diffHours === 1) return '1 hour ago'
        if (diffHours < 24) return `${diffHours} hours ago`
        if (diffDays === 1) return 'Yesterday'
        if (diffDays < 30) return `${diffDays} days ago`
        if (diffMonths === 1) return '1 month ago'
        if (diffMonths < 12) return `${diffMonths} months ago`
        if (diffYears === 1) return '1 year ago'
        return `${diffYears} years ago`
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
