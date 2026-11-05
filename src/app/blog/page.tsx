import React from 'react'
import Link from 'next/link'
import { Metadata } from 'next'
import { getBlogPosts } from '@/lib/blogs'
import BlogListClient from '@/components/blog/BlogListClient'
import Footer from '@/components/layout/Footer'
import { BookOpen } from 'lucide-react'

// Revalidate every 60s for fresh content & view updates
export const revalidate = 60

export const metadata: Metadata = {
    title: 'The Kanelijo Hub — Student Living, Verified Rooms & Platform Guides',
    description: 'Read the latest guides on zero-brokerage housing in Sehore, student tips, earning through the Kanelijo Referral Program, and technology updates.',
    alternates: { canonical: 'https://kanelijo.com/blog' },
    openGraph: {
        title: 'The Kanelijo Hub — Student Living & Zero Brokerage',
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
        name: 'The Kanelijo Hub',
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
        <div className="bg-[#FAF9F6] min-h-screen text-[#1A1A1A] selection:bg-[#E86043] selection:text-white">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(blogCollectionJsonLd) }}
            />

            {/* Editorial Hero Header */}
            <div className="pt-10 pb-12 sm:pt-16 sm:pb-16 border-b border-stone-200/60 bg-gradient-to-b from-[#FFFDF9] to-[#FAF9F6]">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
                    
                    <div className="flex items-center justify-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDECE7] text-[#D95338] text-[11px] font-black uppercase tracking-wider shadow-2xs">
                            <BookOpen className="w-3.5 h-3.5" /> Kanelijo Editorial
                        </span>
                    </div>

                    <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif tracking-tight text-[#111111] leading-[1.12] font-normal">
                        The Kanelijo Hub
                    </h1>

                    <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl mx-auto font-normal">
                        Insights on zero-brokerage housing, finding safe student rooms in Sehore, and building India&apos;s most trusted student living network.
                    </p>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <BlogListClient initialPosts={posts} />
            </div>

            <Footer />
        </div>
    )
}
