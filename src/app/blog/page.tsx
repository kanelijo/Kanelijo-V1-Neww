import React from 'react'
import Link from 'next/link'
import { Metadata } from 'next'
import { getBlogPosts } from '@/lib/blogs'
import BlogListClient from '@/components/blog/BlogListClient'
import Footer from '@/components/layout/Footer'
import { Newspaper } from 'lucide-react'

// Revalidate every 60s for fresh content & view updates
export const revalidate = 60

export const metadata: Metadata = {
    title: 'The Kanelijo Gazette — Student Living, Verified Rooms & Real Estate Guides',
    description: 'Read the latest guides on zero-brokerage housing in Sehore, student tips, earning through the Kanelijo Referral Program, and technology updates.',
    alternates: { canonical: 'https://kanelijo.com/blog' },
    openGraph: {
        title: 'The Kanelijo Gazette — Student Living & Zero Brokerage',
        description: 'Guides, tips, and updates for students and property owners across India.',
        url: 'https://kanelijo.com/blog',
        siteName: 'Kanelijo',
        images: ['https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'],
    }
}

export default async function BlogIndexPage() {
    const posts = await getBlogPosts()

    const blogCollectionJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        '@id': 'https://kanelijo.com/blog#blog',
        name: 'The Kanelijo Gazette',
        description: 'Guides on zero-brokerage student housing, PG selection tips, and community platform updates.',
        url: 'https://kanelijo.com/blog',
        publisher: {
            '@type': 'Organization',
            name: 'Kanelijo',
            url: 'https://kanelijo.com',
            logo: {
                '@type': 'ImageObject',
                url: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
            }
        },
        blogPost: posts.map(post => ({
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.excerpt,
            url: `https://kanelijo.com/blog/${post.slug}`,
            datePublished: post.publishedAt,
            author: {
                '@type': 'Person',
                name: post.authorName,
            }
        }))
    }

    return (
        <div className="bg-[#FAF9F6] min-h-screen text-[#1A1A1A] selection:bg-[#E83A30] selection:text-white">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(blogCollectionJsonLd) }}
            />

            {/* Masthead Header in Kanelijo Curve & Block Style */}
            <header className="pt-4 sm:pt-6">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
                    
                    {/* Top Meta Bar */}
                    <div className="flex items-center justify-between text-[11px] text-stone-500 font-medium px-1">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="font-bold text-stone-800">Sehore, MP • 24°C</span>
                            <span className="hidden sm:inline text-stone-300">•</span>
                            <span className="hidden sm:inline">India&apos;s Student Living Gazette</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-stone-500">Updated Daily</span>
                            <span className="text-stone-300">•</span>
                            <Link href="/rooms" className="text-[#E83A30] font-bold hover:underline">
                                Browse Verified Rooms
                            </Link>
                        </div>
                    </div>

                    {/* Masthead Card Block with Kanelijo Curves */}
                    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-2xs text-center space-y-3">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDECE7] text-[#D95338] text-[10px] sm:text-[11px] font-black uppercase tracking-wider">
                            <Newspaper className="w-3.5 h-3.5" /> The Official Newsroom
                        </div>

                        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#111111] leading-none uppercase">
                            The Kanelijo Gazette
                        </h1>

                        <p className="text-xs sm:text-sm text-stone-500 max-w-lg mx-auto leading-relaxed">
                            Zero-brokerage student housing guides, PG advice, rental laws in MP, and college life insights.
                        </p>
                    </div>

                </div>
            </header>

            {/* Main Editorial Feed */}
            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                <BlogListClient initialPosts={posts} />
            </main>

            <Footer />
        </div>
    )
}
