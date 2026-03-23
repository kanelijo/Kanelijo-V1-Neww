import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://team.kanelijo.com';

    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: [
                '/dashboard', 
                '/list-room', 
                '/list-shop', 
                '/list-library', 
                '/post-job', 
                '/api/', 
                '/verify-otp'
            ],
        },
        sitemap: `${baseUrl}/sitemap.xml`,
    }
}
