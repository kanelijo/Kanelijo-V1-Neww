import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    const baseUrl = 'https://www.kanelijo.com';

    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: [
                '/dashboard',
                '/post-job',
                '/api/',
                '/verify-otp',
                '/admin',
                '/dev-dashboard',
                '/dev',
                '/complete-profile',
                '/network/',
            ],
        },
        sitemap: `${baseUrl}/sitemap.xml`,
    }
}
