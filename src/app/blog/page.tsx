import React from 'react'
import Link from 'next/link'
import { Metadata } from 'next'
import { getBlogPosts } from '@/lib/blogs'
import BlogListClient from '@/components/blog/BlogListClient'
import BlogSlideshow from '@/components/blog/BlogSlideshow'
import Footer from '@/components/layout/Footer'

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

            {/* Header with Home-Page Typography & Decreased Curveness */}
            <header className="pt-6 sm:pt-10">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
                    
                    {/* Top Meta Bar */}
                    <div className="flex items-center justify-between text-xs text-stone-500 font-medium px-1">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="font-bold text-stone-800">Sehore, MP • 24°C</span>
                            <span className="hidden sm:inline text-stone-300">•</span>
                            <span className="hidden sm:inline text-stone-500">Student Living &amp; Zero Brokerage</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-stone-400">Updated Daily</span>
                            <span className="text-stone-300">•</span>
                            <Link href="/rooms" className="text-[#E05A38] font-bold hover:underline">
                                Browse Rooms
                            </Link>
                        </div>
                    </div>

                    {/* Page Heading matching Homepage typography */}
                    <div className="space-y-1">
                        <p className="text-xs font-black tracking-widest uppercase text-stone-500">
                            STUDENT LIVING &amp; ZERO BROKERAGE
                        </p>
                        <h1 className="text-3xl sm:text-5xl font-serif text-[#111111] font-normal leading-[1.15]">
                            The Kanelijo <span className="text-[#E05A38]">Gazette</span>
                        </h1>
                        <p className="text-xs sm:text-sm text-stone-600 max-w-lg leading-relaxed pt-0.5">
                            Verified rental checklists, student living guides, and zero-brokerage updates.
                        </p>
                    </div>

                    {/* Most Read & Most Visited Slideshow Carousel */}
                    <BlogSlideshow posts={posts} />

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
