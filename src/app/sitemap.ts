import { MetadataRoute } from 'next'
import { createClient } from '@/utils/supabase/server'
import { getBlogPosts } from '@/lib/blogs-server'

const POPULAR_CITIES = ['Sehore', 'Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://www.kanelijo.com'
    const supabase = createClient()

    // 1. Static Pages — high priority crawlable pages
    const routes: MetadataRoute.Sitemap = [
        { path: '', priority: 1, changeFrequency: 'daily' as const },
        { path: '/rooms', priority: 0.9, changeFrequency: 'daily' as const },
        { path: '/referral', priority: 0.9, changeFrequency: 'daily' as const },
        { path: '/blog', priority: 0.8, changeFrequency: 'daily' as const },
        { path: '/team43', priority: 0.9, changeFrequency: 'daily' as const },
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
        url: `${baseUrl}${r.path}`,
        lastModified: new Date(),
        changeFrequency: r.changeFrequency,
        priority: r.priority,
    }))

    // 2. City-targeted room discovery URLs
    const cityRoutes: MetadataRoute.Sitemap = POPULAR_CITIES.map(city => ({
        url: `${baseUrl}/rooms?city=${encodeURIComponent(city)}`,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: 0.85,
    }))

    // 3. Blog articles (Gazette)
    let blogRoutes: MetadataRoute.Sitemap = []
    try {
        const posts = await getBlogPosts()
        blogRoutes = posts.map(post => ({
            url: `${baseUrl}/blog/${post.slug}`,
            lastModified: post.publishedAt ? new Date(post.publishedAt) : new Date(),
            changeFrequency: 'weekly' as const,
            priority: 0.8,
        }))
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
            supabase.from('properties').select('id, created_at'),
        ])

        const roomRoutes = (roomsReq.data || []).map(room => ({
            url: `${baseUrl}/rooms/${room.id}`,
            lastModified: new Date(room.created_at),
            changeFrequency: 'weekly' as const,
            priority: 0.8,
        }))

        const libRoutes = (libsReq.data || []).map(lib => ({
            url: `${baseUrl}/libraries/${lib.id}`,
            lastModified: new Date(lib.created_at),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        }))

        const shopRoutes = (shopsReq.data || []).map(shop => ({
            url: `${baseUrl}/shops/${shop.id}`,
            lastModified: new Date(shop.created_at),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        }))

        const eduRoutes = (eduReq.data || []).map(edu => ({
            url: `${baseUrl}/education/${edu.id}`,
            lastModified: new Date(edu.created_at),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        }))

        const propRoutes = (propsReq.data || []).map(prop => ({
            url: `${baseUrl}/properties/${prop.id}`,
            lastModified: new Date(prop.created_at),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        }))

        return [...routes, ...cityRoutes, ...blogRoutes, ...roomRoutes, ...libRoutes, ...shopRoutes, ...eduRoutes, ...propRoutes]
    } catch {
        return [...routes, ...cityRoutes, ...blogRoutes]
    }
}
