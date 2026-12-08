import React from 'react'
import Link from 'next/link'
import { Metadata } from 'next'
import { getBlogPosts } from '@/lib/blogs-server'
import BlogListClient from '@/components/blog/BlogListClient'
import BlogSlideshow from '@/components/blog/BlogSlideshow'
import BlogTimeAgo from '@/components/blog/BlogTimeAgo'
import Footer from '@/components/layout/Footer'
import { KanelijoLogo } from '@/components/ui/KanelijoLogo'
import ThemeToggle from '@/components/layout/ThemeToggle'
import { ArrowRight } from 'lucide-react'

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
        <div className="bg-[var(--bg-canvas)] min-h-screen text-[var(--text-primary)] selection:bg-[#FF6B4A] selection:text-white relative">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(blogCollectionJsonLd) }}
            />

            {/* Isolated Clean Frosted Top Bar */}
            <nav className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-2xl supports-[backdrop-filter]:bg-[var(--bg-glass)]">
                <div className="max-w-6xl mx-auto flex h-14 sm:h-16 items-center justify-between gap-3 px-4 sm:px-6">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link href="/" className="shrink-0 hover:opacity-85 transition-opacity" aria-label="Kanelijo Home">
                            <KanelijoLogo size="sm" />
                        </Link>
                        <span className="h-4 w-px bg-[var(--border-subtle)] hidden sm:inline-block" />
                        <span className="hidden sm:inline-block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            Gazette
                        </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        <Link
                            href="/rooms"
                            className="hidden sm:inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[#FF9F0A]/50 transition-colors"
                        >
                            Find Rooms
                        </Link>
                        <ThemeToggle variant="compact" />
                    </div>
                </div>
            </nav>

            {/* Header */}
            <header className="relative pt-8 sm:pt-12 overflow-hidden">
                {/* Subtle Mango ambient radial aura */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-1/2 h-[280px] w-[700px] -translate-x-1/2 rounded-full opacity-20 blur-[100px] dark:opacity-15"
                    style={{
                        background:
                            'radial-gradient(circle, rgba(255,159,10,0.42) 0%, rgba(255,107,74,0.24) 55%, transparent 100%)',
                    }}
                />

                <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 space-y-5 sm:space-y-6">
                    {/* Page Heading */}
                    <div className="space-y-2 text-center">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#FF9F0A]">
                            Editorial &amp; Student Guides
                        </p>
                        <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] leading-[1.08]">
                            The Kanelijo <span className="mango-text-gradient">Gazette</span>
                        </h1>
                        <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-lg leading-relaxed mx-auto">
                            Verified rental checklists, student living guides, and zero-brokerage updates.
                        </p>
                    </div>

                    {/* Latest Story Notification Bar */}
                    {latestPost && (
                        <aside 
                            aria-label="Latest Article Notification"
                            className="bg-[var(--bg-surface)] rounded-2xl p-3 sm:px-4 sm:py-3 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] flex flex-wrap items-center justify-between gap-2.5 group hover:border-[rgba(255,159,10,0.34)] transition-colors"
                        >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white text-[10px] font-semibold uppercase tracking-wider shrink-0">
                                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                                    Latest Post
                                </span>
                                <BlogTimeAgo 
                                    dateString={latestPost.publishedAt}
                                    className="text-[11px] font-semibold text-[var(--text-secondary)] shrink-0 tabular-nums"
                                />
                                <span className="hidden sm:inline text-[var(--border-strong)]">•</span>
                                <Link
                                    href={`/blog/${latestPost.slug}`}
                                    className="text-xs sm:text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)] hover:text-[#FF9F0A] transition-colors truncate"
                                    title={latestPost.title}
                                >
                                    &ldquo;{latestPost.title}&rdquo;
                                </Link>
                            </div>

                            <Link
                                href={`/blog/${latestPost.slug}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF9F0A] hover:text-[#FF6B4A] transition-colors shrink-0"
                            >
                                <span>Read Story</span>
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                        </aside>
                    )}

                    {/* Most Read & Most Visited Slideshow Carousel */}
                    <BlogSlideshow posts={posts} />
                </div>
            </header>

            {/* Main Editorial Feed */}
            <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
                <BlogListClient posts={posts} />
            </main>

            <Footer />
        </div>
    )
}
