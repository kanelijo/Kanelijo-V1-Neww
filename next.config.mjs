/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        formats: ['image/avif', 'image/webp'],
        minimumCacheTTL: 86400,
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'api.qrserver.com',
                port: '',
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: 'images.unsplash.com',
                port: '',
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: 'sybyxiwwdxqpspxsuniq.supabase.co',
                port: '',
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: 'res.cloudinary.com',
                port: '',
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: 'image.pollinations.ai',
                port: '',
                pathname: '/**',
            }
        ],
    },
    typescript: {
        ignoreBuildErrors: false,
    },
    eslint: {
        ignoreDuringBuilds: false,
    },
    async redirects() {
        return [
            {
                source: '/network',
                destination: '/',
                permanent: true,
            },
            {
                source: '/network/:path*',
                destination: '/',
                permanent: true,
            },
            {
                source: '/team43',
                destination: '/',
                permanent: true,
            },
            {
                source: '/securebox',
                destination: '/',
                permanent: true,
            },
        ];
    },
};

export default nextConfig;
