import { MetadataRoute } from 'next'
import { createClient } from '@/utils/supabase/server'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://kanelijo.com'
    const supabase = createClient()

    // Static pages
    const routes = [
        '',
        '/rooms',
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

    // Dynamic Rooms
    try {
        const { data: rooms } = await supabase
            .from('rooms')
            .select('id, updated_at')
            .eq('status', 'Available')

        const roomRoutes = (rooms || []).map(room => ({
            url: `${baseUrl}/rooms/${room.id}`,
            lastModified: new Date(room.updated_at),
            changeFrequency: 'weekly' as const,
            priority: 0.6,
        }))

        return [...routes, ...roomRoutes]
    } catch (error) {
        return routes
    }
}
