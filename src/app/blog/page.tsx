import React from 'react'
import Link from 'next/link'
import { Metadata } from 'next'
import { formatTimeAgo, formatFullDateTime, isRecentPost } from '@/lib/blogs'
import { getBlogPosts } from '@/lib/blogs-server'
import BlogListClient from '@/components/blog/BlogListClient'
import BlogSlideshow from '@/components/blog/BlogSlideshow'
import BlogTimeAgo from '@/components/blog/BlogTimeAgo'
import Footer from '@/components/layout/Footer'
import { ArrowRight, Sparkles } from 'lucide-react'

// Revalidate every 60s for fresh content & view updates
export const revalidate = 60

export const metadata: Metadata = {
    title: 'The Kanelijo Gazette — Student Living, Verified Rooms & Real Estate Guides',
    description: 'Read the latest guides on zero-brokerage student housing, PG selection tips, earning through the Kanelijo Referral Program, and student living across India.',
    alternates: { canonical: 'https://www.kanelijo.com/blog' },
    openGraph: {
        title: 'The Kanelijo Gazette — Student Living & Zero Brokerage',
        description: 'Guides, tips, and updates for students and property owners across India.',
        url: 'https://www.kanelijo.com/blog',
        siteName: 'Kanelijo',
        images: ['https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'],
    }
}

export default async function BlogIndexPage() {
    const posts = await getBlogPosts()
    const latestPost = posts.length > 0 ? posts[0] : null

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
        <div className="bg-[#FAF9F6] min-h-screen text-[#1A1A1A] selection:bg-[#E83A30] selection:text-white -mt-14">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(blogCollectionJsonLd) }}
            />

            {/* Header with Home-Page Typography & Decreased Curveness */}
            <header className="pt-3 sm:pt-6">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 sm:space-y-4">
                    
                    {/* Page Heading matching Homepage typography */}
                    <div className="space-y-1 text-center">
                        <h1 className="text-3xl sm:text-5xl font-serif text-[#111111] font-normal leading-[1.15]">
                            The Kanelijo <span className="text-[#E05A38]">Gazette</span>
                        </h1>
                        <p className="text-xs sm:text-sm text-stone-600 max-w-lg leading-relaxed pt-0.5 mx-auto">
                            Verified rental checklists, student living guides, and zero-brokerage updates.
                        </p>
                    </div>

                    {/* Latest Story Notification Bar with Live Accurate Timestamp */}
                    {latestPost && (
                        <aside 
                            aria-label="Latest Article Notification"
                            className="bg-white rounded-xl p-2.5 sm:px-4 sm:py-2.5 border border-stone-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-2.5 group hover:border-[#E05A38]/40 transition-colors"
                        >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E05A38] text-white text-[10px] font-black uppercase tracking-wider shrink-0 shadow-2xs">
                                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                                    Latest Post
                                </span>
                                <BlogTimeAgo 
                                    dateString={latestPost.publishedAt}
                                    className="text-[11px] font-bold text-stone-600 shrink-0"
                                />
                                <span className="hidden sm:inline text-stone-300">•</span>
                                <Link
                                    href={`/blog/${latestPost.slug}`}
                                    className="font-serif text-xs sm:text-sm text-[#111111] hover:text-[#E05A38] transition-colors truncate font-normal group-hover:underline"
                                    title={latestPost.title}
                                >
                                    &ldquo;{latestPost.title}&rdquo;
                                </Link>
                            </div>

                            <Link
                                href={`/blog/${latestPost.slug}`}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#E05A38] hover:text-black transition-colors shrink-0"
                            >
                                <span>Read Story</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </aside>
                    )}

                    {/* Most Read & Most Visited Slideshow Carousel */}
                    <BlogSlideshow posts={posts} />

                </div>
            </header>

            {/* Main Editorial Feed */}
            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                <BlogListClient posts={posts} />
            </main>

            <Footer />
        </div>
    )
}
