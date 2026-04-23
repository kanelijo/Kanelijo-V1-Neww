import { MetadataRoute } from 'next'
import { createClient } from '@/utils/supabase/server'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://kanelijo.com'
    const supabase = createClient()

    // 1. Static Pages
    const routes = [
        '',
        '/rooms',
        '/network',
        '/network/discover',
        '/libraries',
        '/shops',
        '/jobs',
        '/about',
        '/contact',
        '/help',
        '/terms',
        '/privacy'
    ].map(route => ({
        url: `${baseUrl}${route}`,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: route === '' ? 1 : 0.8,
    }))

    // 2. Dynamic Deep-Link Ecosystem Routes
    try {
        const [roomsReq, libsReq, shopsReq] = await Promise.all([
            supabase.from('rooms').select('id, created_at'),
            supabase.from('libraries').select('id, created_at'),
            supabase.from('shops').select('id, created_at')
        ]);

        const roomRoutes = (roomsReq.data || []).map(room => ({
            url: `${baseUrl}/rooms/${room.id}`,
            lastModified: new Date(room.created_at),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        }))

        const libRoutes = (libsReq.data || []).map(lib => ({
            url: `${baseUrl}/libraries/${lib.id}`,
            lastModified: new Date(lib.created_at),
            changeFrequency: 'weekly' as const,
            priority: 0.6,
        }))

        const shopRoutes = (shopsReq.data || []).map(shop => ({
            url: `${baseUrl}/shops/${shop.id}`,
            lastModified: new Date(shop.created_at),
            changeFrequency: 'weekly' as const,
            priority: 0.6,
        }))

        return [...routes, ...roomRoutes, ...libRoutes, ...shopRoutes]
    } catch (error) {
        // Fallback to static routes if database connectivity lags during build
        return routes 
    }
}
