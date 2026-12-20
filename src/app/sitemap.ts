import { MetadataRoute } from 'next'
import { createClient } from '@/utils/supabase/server'
import { getBlogPosts } from '@/lib/blogs-server'
import { isPublishedPublicBlogPost, resolveBlogLastModified } from '@/lib/blogs'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const BASE_URL = 'https://www.kanelijo.com'
const POPULAR_CITIES = ['Sehore', 'Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain']

function deduplicateSitemapEntries(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
    const byUrl = new Map<string, MetadataRoute.Sitemap[number]>()

    for (const entry of entries) {
        if (!entry.url) continue
        const key = entry.url.trim()
        const existing = byUrl.get(key)

        if (!existing) {
            byUrl.set(key, { ...entry, url: key })
            continue
        }

        // Preserve the freshest valid lastModified date if duplicate URLs appear
        const existingTime = existing.lastModified ? new Date(existing.lastModified).getTime() : 0
        const candidateTime = entry.lastModified ? new Date(entry.lastModified).getTime() : 0
        if (candidateTime > existingTime) {
            byUrl.set(key, { ...existing, ...entry, url: key })
        }
    }

    return Array.from(byUrl.values())
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const supabase = createClient()

    // 1. Static Pages — high priority crawlable pages
    const routes: MetadataRoute.Sitemap = [
        { path: '', priority: 1, changeFrequency: 'daily' as const },
        { path: '/rooms', priority: 0.9, changeFrequency: 'daily' as const },
        { path: '/referral', priority: 0.9, changeFrequency: 'daily' as const },
        { path: '/communities', priority: 0.8, changeFrequency: 'weekly' as const },
        { path: '/communities/sehore', priority: 0.8, changeFrequency: 'weekly' as const },
        { path: '/communities/bhopal', priority: 0.8, changeFrequency: 'weekly' as const },
        { path: '/blog', priority: 0.8, changeFrequency: 'daily' as const },
        { path: '/properties', priority: 0.9, changeFrequency: 'daily' as const },
        { path: '/libraries', priority: 0.9, changeFrequency: 'daily' as const },
        { path: '/education', priority: 0.9, changeFrequency: 'daily' as const },
        { path: '/shops', priority: 0.8, changeFrequency: 'daily' as const },
        { path: '/jobs', priority: 0.8, changeFrequency: 'daily' as const },
        { path: '/list-library', priority: 0.6, changeFrequency: 'weekly' as const },
        { path: '/list-education', priority: 0.6, changeFrequency: 'weekly' as const },
        { path: '/list-room', priority: 0.6, changeFrequency: 'weekly' as const },
        { path: '/list-property', priority: 0.6, changeFrequency: 'weekly' as const },
        { path: '/list-shop', priority: 0.6, changeFrequency: 'weekly' as const },
        { path: '/about', priority: 0.5, changeFrequency: 'monthly' as const },
        { path: '/contact', priority: 0.5, changeFrequency: 'monthly' as const },
        { path: '/join', priority: 0.5, changeFrequency: 'monthly' as const },
        { path: '/trust-and-safety', priority: 0.4, changeFrequency: 'monthly' as const },
        { path: '/help', priority: 0.4, changeFrequency: 'monthly' as const },
        { path: '/terms', priority: 0.3, changeFrequency: 'monthly' as const },
        { path: '/privacy', priority: 0.3, changeFrequency: 'monthly' as const },
        { path: '/refund-policy', priority: 0.3, changeFrequency: 'monthly' as const },
        { path: '/shipping-policy', priority: 0.3, changeFrequency: 'monthly' as const },
    ].map(r => ({
        url: `${BASE_URL}${r.path}`,
        lastModified: new Date(),
        changeFrequency: r.changeFrequency,
        priority: r.priority,
    }))

    // 2. City-targeted room discovery URLs
    const cityRoutes: MetadataRoute.Sitemap = POPULAR_CITIES.map(city => ({
        url: `${BASE_URL}/rooms?city=${encodeURIComponent(city)}`,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: 0.85,
    }))

    // 3. Published, public Blog articles (same source & exact slugs as /blog)
    let blogRoutes: MetadataRoute.Sitemap = []
    try {
        const posts = await getBlogPosts()
        blogRoutes = posts
            .filter(isPublishedPublicBlogPost)
            .map(post => {
                const cleanSlug = post.slug.trim().replace(/^\/+|\/+$/g, '')
                const lastmod = resolveBlogLastModified(post)
                return {
                    url: `${BASE_URL}/blog/${encodeURIComponent(cleanSlug)}`,
                    ...(lastmod ? { lastModified: lastmod } : {}),
                    changeFrequency: 'weekly' as const,
                    priority: 0.8,
                }
            })
    } catch {
        blogRoutes = []
    }

    // 4. Dynamic Deep-Link Routes — every listing gets its own indexed page
    try {
        const [roomsReq, libsReq, shopsReq, eduReq, propsReq] = await Promise.all([
            supabase.from('rooms').select('id, created_at'),
            supabase.from('libraries').select('id, created_at'),
            supabase.from('shops').select('id, created_at'),
            supabase.from('education_services').select('id, created_at'),
            supabase.from('properties').select('id, created_at').eq('status', 'active'),
        ])

        const roomRoutes = (roomsReq.data || []).map(room => ({
            url: `${BASE_URL}/rooms/${room.id}`,
            lastModified: new Date(room.created_at),
            changeFrequency: 'weekly' as const,
            priority: 0.8,
        }))

        const libRoutes = (libsReq.data || []).map(lib => ({
            url: `${BASE_URL}/libraries/${lib.id}`,
            lastModified: new Date(lib.created_at),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        }))

        const shopRoutes = (shopsReq.data || []).map(shop => ({
            url: `${BASE_URL}/shops/${shop.id}`,
            lastModified: new Date(shop.created_at),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        }))

        const eduRoutes = (eduReq.data || []).map(edu => ({
            url: `${BASE_URL}/education/${edu.id}`,
            lastModified: new Date(edu.created_at),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        }))

        const propRoutes = (propsReq.data || []).map(prop => ({
            url: `${BASE_URL}/properties/${prop.id}`,
            lastModified: new Date(prop.created_at),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        }))

        return deduplicateSitemapEntries([
            ...routes,
            ...cityRoutes,
            ...blogRoutes,
            ...roomRoutes,
            ...libRoutes,
            ...shopRoutes,
            ...eduRoutes,
            ...propRoutes,
        ])
    } catch {
        return deduplicateSitemapEntries([...routes, ...cityRoutes, ...blogRoutes])
    }
}
