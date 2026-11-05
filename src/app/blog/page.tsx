import React from 'react'
import Link from 'next/link'
import { Metadata } from 'next'
import { getBlogPosts } from '@/lib/blogs'
import BlogListClient from '@/components/blog/BlogListClient'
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
        <div className="bg-[#FAF9F6] min-h-screen text-[#1A1A1A] selection:bg-[#B91C1C] selection:text-white">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(blogCollectionJsonLd) }}
            />

            {/* The Hindu-Inspired Newspaper Masthead */}
            <header className="border-b border-stone-300 bg-white">
                
                {/* Top Weather & Date Meta Bar */}
                <div className="border-b border-stone-200 py-1.5 px-4 sm:px-6 lg:px-8 text-[11px] text-stone-500 font-sans">
                    <div className="max-w-5xl mx-auto flex items-center justify-between">
                        <div className="flex items-center gap-2 sm:gap-3">
                            <span className="font-semibold text-stone-800">Sehore, MP • 24°C</span>
                            <span className="hidden sm:inline text-stone-300">|</span>
                            <span className="hidden sm:inline text-stone-600">India&apos;s Student Living Journal</span>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                            <span className="text-stone-700 font-medium">Updated Daily</span>
                            <span className="text-stone-300">|</span>
                            <Link href="/rooms" className="text-[#B91C1C] font-bold hover:underline">
                                Browse Rooms
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Stately Newspaper Masthead */}
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 text-center">
                    <div className="border-y-2 border-stone-900 py-2.5 sm:py-3.5">
                        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-serif font-black tracking-tight text-[#111111] uppercase leading-none">
                            The Kanelijo Gazette
                        </h1>
                        <p className="mt-1 text-[9px] sm:text-[11px] font-sans tracking-[0.2em] text-stone-600 uppercase font-semibold">
                            Student Housing • Zero Brokerage • Real Estate &amp; Campus Guides
                        </p>
                    </div>
                </div>

            </header>

            {/* Main Editorial Content Area */}
            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
                <BlogListClient initialPosts={posts} />
            </main>

            <Footer />
        </div>
    )
}
