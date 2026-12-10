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

export const revalidate = 60

export const metadata: Metadata = {
    title: 'The Kanelijo Gazette — Student Living, Verified Rooms & Real Estate Guides',
    description: 'Read guides on zero-brokerage student housing, PG selection tips, referrals, and student living across India.',
    alternates: { canonical: 'https://www.kanelijo.com/blog' },
    openGraph: {
        title: 'The Kanelijo Gazette — Student Living & Zero Brokerage',
        description: 'Guides, checklists, and updates for students and property owners across India.',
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
        description: 'Guides on zero-brokerage student housing, PG selection tips, and community updates.',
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
        <div className="bg-[var(--bg-canvas)] min-h-screen text-[var(--text-primary)]">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(blogCollectionJsonLd) }}
            />

            {/* Top Bar */}
            <nav className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
                <div className="max-w-5xl mx-auto flex h-14 sm:h-16 items-center justify-between gap-3 px-4 sm:px-6">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link href="/" className="shrink-0 hover:opacity-85 transition-opacity" aria-label="Kanelijo Home">
                            <KanelijoLogo size="sm" />
                        </Link>
                        <span className="h-4 w-px bg-[var(--border-subtle)] hidden sm:inline-block" />
                        <span className="hidden sm:inline-block text-xs font-medium text-[var(--text-secondary)]">
                            Gazette
                        </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        <Link
                            href="/rooms"
                            className="hidden sm:inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                        >
                            Find Rooms
                        </Link>
                        <ThemeToggle variant="compact" />
                    </div>
                </div>
            </nav>

            {/* Header */}
            <header className="pt-8 sm:pt-12">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
                    <div className="space-y-2 text-center">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B]">
                            Editorial &amp; Guides
                        </p>
                        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                            The Kanelijo Gazette
                        </h1>
                        <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-lg leading-relaxed mx-auto">
                            Rental checklists, student living guides, and zero-brokerage updates.
                        </p>
                    </div>

                    {latestPost && (
                        <aside
                            aria-label="Latest Article"
                            className="bg-[var(--bg-surface)] rounded-2xl px-4 py-3 border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2.5"
                        >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <span className="px-2.5 py-0.5 rounded-full bg-[#FAF0E9] dark:bg-[#231B16] text-[#B24B2B] dark:text-[#E07A5B] text-[11px] font-semibold shrink-0">
                                    Latest
                                </span>
                                <BlogTimeAgo
                                    dateString={latestPost.publishedAt}
                                    className="text-xs text-[var(--text-secondary)] shrink-0 tabular-nums"
                                />
                                <span className="hidden sm:inline text-[var(--border-strong)]">•</span>
                                <Link
                                    href={`/blog/${latestPost.slug}`}
                                    className="text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:text-[#B24B2B] dark:hover:text-[#E07A5B] transition-colors truncate"
                                    title={latestPost.title}
                                >
                                    {latestPost.title}
                                </Link>
                            </div>

                            <Link
                                href={`/blog/${latestPost.slug}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B24B2B] dark:text-[#E07A5B] hover:opacity-80 transition-opacity shrink-0"
                            >
                                <span>Read</span>
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                        </aside>
                    )}

                    <BlogSlideshow posts={posts} />
                </div>
            </header>

            {/* Main Feed */}
            <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
                <BlogListClient posts={posts} />
            </main>

            <Footer />
        </div>
    )
}
