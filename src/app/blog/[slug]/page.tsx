import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { formatFullDateTime, isRecentPost } from '@/lib/blogs'
import { getBlogPostBySlug, getBlogPosts } from '@/lib/blogs-server'
import { ArrowLeft, BookOpen, ChevronRight, Eye, Home } from 'lucide-react'
import Footer from '@/components/layout/Footer'
import BlogViewTracker from '@/components/blog/BlogViewTracker'
import BlogShareActions from '@/components/blog/BlogShareActions'
import BlogTimeAgo from '@/components/blog/BlogTimeAgo'
import { KanelijoLogo } from '@/components/ui/KanelijoLogo'
import ThemeToggle from '@/components/layout/ThemeToggle'
import { Metadata } from 'next'

interface Props {
    params: {
        slug: string
    }
}

export const dynamic = 'force-dynamic'
export const dynamicParams = true
export const revalidate = 60

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    try {
        const post = await getBlogPostBySlug(params?.slug)
        if (!post) {
            return {
                title: 'Article Not Found | Kanelijo Gazette',
                description: 'The requested student housing guide or article could not be found.',
            }
        }

        const cover = post.coverImage || 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'

        return {
            title: `${post.title} — The Kanelijo Gazette`,
            description: post.excerpt,
            alternates: { canonical: `https://www.kanelijo.com/blog/${post.slug}` },
            openGraph: {
                title: `${post.title} | The Kanelijo Gazette`,
                description: post.excerpt,
                url: `https://www.kanelijo.com/blog/${post.slug}`,
                siteName: 'Kanelijo',
                images: [cover],
                type: 'article',
                publishedTime: post.publishedAt,
                authors: [post.authorName || 'Kanelijo Editorial'],
            },
            twitter: {
                card: 'summary_large_image',
                title: post.title,
                description: post.excerpt,
                images: [cover],
            }
        }
    } catch {
        return {
            title: 'The Kanelijo Gazette — Student Living Guides',
        }
    }
}

function parseInline(text: string): React.ReactNode[] {
    if (!text) return []
    const regex = /(\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)]+)\))/g
    const elements: React.ReactNode[] = []
    let lastIndex = 0
    let match: RegExpExecArray | null

    while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
            elements.push(text.slice(lastIndex, match.index))
        }

        if (match[2]) {
            elements.push(
                <strong key={match.index} className="font-semibold text-[var(--text-primary)]">
                    {match[2]}
                </strong>
            )
        } else if (match[3]) {
            elements.push(
                <em key={match.index} className="italic text-[var(--text-secondary)]">
                    {match[3]}
                </em>
            )
        } else if (match[4] && match[5]) {
            elements.push(
                <a
                    key={match.index}
                    href={match[5]}
                    className="text-[#B24B2B] dark:text-[#E07A5B] font-medium underline underline-offset-4 hover:opacity-80 transition-opacity"
                >
                    {match[4]}
                </a>
            )
        }

        lastIndex = regex.lastIndex
    }

    if (lastIndex < text.length) {
        elements.push(text.slice(lastIndex))
    }

    return elements.length > 0 ? elements : [text]
}

function renderMarkdown(content: string) {
    if (!content) return null

    const rawLines = content.split('\n')
    const blocks: React.ReactNode[] = []
    let i = 0

    while (i < rawLines.length) {
        const line = rawLines[i].trim()

        if (!line) {
            i++
            continue
        }

        if (line.startsWith('## ')) {
            const headingText = line.replace(/^##\s+/, '')
            blocks.push(
                <h2
                    key={`h2-${i}`}
                    className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] mt-8 mb-4 tracking-[-0.02em] leading-snug border-b border-[var(--border-subtle)] pb-2.5"
                >
                    {headingText}
                </h2>
            )
            i++
            continue
        }

        if (line.startsWith('### ')) {
            const headingText = line.replace(/^###\s+/, '')
            blocks.push(
                <h3
                    key={`h3-${i}`}
                    className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] mt-6 mb-3 tracking-[-0.015em] leading-snug"
                >
                    {headingText}
                </h3>
            )
            i++
            continue
        }

        if (
            line.toLowerCase().startsWith('**sources / reference') ||
            line.toLowerCase().startsWith('sources / reference') ||
            line.toLowerCase().startsWith('**source:') ||
            line.toLowerCase().startsWith('sources:')
        ) {
            const cleanCitation = line
                .replace(/\*\*sources?\s*\/\s*references?:\*\*/i, '')
                .replace(/sources?\s*\/\s*references?:/i, '')
                .replace(/\*\*sources?:\*\*/i, '')
                .replace(/sources?:/i, '')
                .trim()

            blocks.push(
                <div
                    key={`source-${i}`}
                    className="mt-8 p-4 bg-[#FBF6EA] dark:bg-[#272115] border border-[var(--border-subtle)] rounded-xl flex items-start gap-3 text-xs sm:text-sm text-[var(--text-primary)]"
                >
                    <BookOpen className="w-4 h-4 text-[#9A6B16] dark:text-[#DEC07D] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-0.5">
                        <span className="font-semibold text-[#9A6B16] dark:text-[#DEC07D] uppercase tracking-wider text-[10px] block">
                            Sources &amp; References
                        </span>
                        <div className="text-[var(--text-secondary)] leading-relaxed">
                            {parseInline(cleanCitation)}
                        </div>
                    </div>
                </div>
            )
            i++
            continue
        }

        if (line.match(/^[-*]\s+/)) {
            const listItems: string[] = []
            while (i < rawLines.length && rawLines[i].trim().match(/^[-*]\s+/)) {
                listItems.push(rawLines[i].trim().replace(/^[-*]\s+/, ''))
                i++
            }
            blocks.push(
                <ul
                    key={`ul-${i}`}
                    className="list-disc pl-6 my-4 space-y-2 text-[var(--text-primary)]/90 text-[15px] sm:text-[17px] leading-relaxed marker:text-[#B24B2B] dark:marker:text-[#E07A5B]"
                >
                    {listItems.map((item, itemIdx) => (
                        <li key={itemIdx} className="leading-relaxed">
                            {parseInline(item)}
                        </li>
                    ))}
                </ul>
            )
            continue
        }

        if (line.match(/^\d+\.\s+/)) {
            const listItems: { num: string; text: string }[] = []
            while (i < rawLines.length && rawLines[i].trim().match(/^\d+\.\s+/)) {
                const currentLine = rawLines[i].trim()
                const num = currentLine.match(/^\d+/)?.[0] || '1'
                const text = currentLine.replace(/^\d+\.\s+/, '')
                listItems.push({ num, text })
                i++
            }
            blocks.push(
                <ol
                    key={`ol-${i}`}
                    className="list-decimal pl-6 my-4 space-y-2.5 text-[var(--text-primary)]/90 text-[15px] sm:text-[17px] leading-relaxed marker:font-semibold marker:text-[#B24B2B] dark:marker:text-[#E07A5B] tabular-nums"
                >
                    {listItems.map((item, itemIdx) => (
                        <li key={itemIdx} className="leading-relaxed pl-1">
                            {parseInline(item.text)}
                        </li>
                    ))}
                </ol>
            )
            continue
        }

        blocks.push(
            <p
                key={`p-${i}`}
                className="text-[var(--text-primary)]/90 leading-[1.8] text-[16px] sm:text-[17px] mb-5 font-normal"
            >
                {parseInline(line)}
            </p>
        )
        i++
    }

    return blocks
}

export default async function BlogDetailPage({ params }: Props) {
    const slug = params?.slug
    if (!slug) notFound()

    const post = await getBlogPostBySlug(slug)
    if (!post) notFound()

    let relatedPosts: any[] = []
    try {
        const allPosts = await getBlogPosts()
        relatedPosts = allPosts.filter(p => p.slug !== post.slug).slice(0, 3)
    } catch {
        // non-blocking
    }

    const coverUrl = post.coverImage || 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'

    let formattedDate = 'Recent'
    try {
        if (post.publishedAt) {
            formattedDate = new Date(post.publishedAt).toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })
        }
    } catch {
        formattedDate = 'Recent'
    }

    const articleJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        '@id': `https://kanelijo.com/blog/${post.slug}#blogposting`,
        headline: post.title,
        description: post.excerpt,
        image: coverUrl,
        datePublished: post.publishedAt,
        author: {
            '@type': 'Person',
            name: post.authorName || 'Kanelijo Editorial',
            jobTitle: post.authorRole || 'Student Welfare',
        },
        publisher: {
            '@type': 'Organization',
            name: 'Kanelijo',
            url: 'https://kanelijo.com',
            logo: {
                '@type': 'ImageObject',
                url: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
            }
        },
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `https://kanelijo.com/blog/${post.slug}`,
        }
    }

    return (
        <div className="bg-[var(--bg-canvas)] min-h-screen text-[var(--text-primary)] pb-20">
            <BlogViewTracker slug={post.slug} />

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
            />

            {/* Top Nav */}
            <nav className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
                <div className="max-w-4xl mx-auto flex h-14 sm:h-16 items-center justify-between gap-3 px-4 sm:px-6 text-xs font-medium text-[var(--text-secondary)]">
                    <div className="flex items-center gap-2 min-w-0 truncate">
                        <Link href="/" className="shrink-0 hover:opacity-85 transition-opacity" aria-label="Kanelijo Home">
                            <KanelijoLogo size="sm" />
                        </Link>
                        <ChevronRight className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
                        <Link href="/blog" className="hover:text-[var(--text-primary)] transition-colors">
                            Gazette
                        </Link>
                        <ChevronRight className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0 hidden sm:inline" aria-hidden="true" />
                        <span className="text-[#B24B2B] dark:text-[#E07A5B] font-semibold truncate hidden sm:inline">
                            {post.category || 'Guides'}
                        </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <Link
                            href="/blog"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">All Stories</span>
                        </Link>
                        <ThemeToggle variant="compact" />
                    </div>
                </div>
            </nav>

            {/* Main Article Container */}
            <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10">
                <h1 className="text-2xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-[1.15] tracking-[-0.03em] mb-4">
                    {post.title}
                </h1>

                {post.excerpt && (
                    <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed font-normal mb-5">
                        {post.excerpt}
                    </p>
                )}

                {/* Author Card */}
                <div className="w-fit max-w-full inline-flex flex-wrap items-center gap-3 px-4 py-2.5 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] mb-6">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#FAF0E9] dark:bg-[#231B16] text-[#B24B2B] dark:text-[#E07A5B] flex items-center justify-center font-semibold text-xs">
                            {(post.authorName || 'K')[0].toUpperCase()}
                        </div>
                        <div>
                            <p className="text-[var(--text-primary)] font-semibold text-xs leading-none">
                                {post.authorName || 'Kanelijo Editorial'}
                            </p>
                            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] mt-1 tabular-nums">
                                {isRecentPost(post.publishedAt, 48) ? (
                                    <BlogTimeAgo
                                        dateString={post.publishedAt}
                                        className="text-[#B24B2B] dark:text-[#E07A5B] font-medium"
                                    />
                                ) : (
                                    <span title={`Published on ${formatFullDateTime(post.publishedAt)}`}>
                                        Updated {formattedDate}
                                    </span>
                                )}
                                <span>•</span>
                                <span>{post.readTime || '2 min read'}</span>
                            </div>
                        </div>
                    </div>

                    <span className="w-px h-5 bg-[var(--border-subtle)]" />

                    <div className="flex items-center gap-2">
                        {post.viewsCount > 0 && (
                            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)] bg-[var(--bg-canvas)] px-2.5 py-1 rounded-full border border-[var(--border-subtle)] tabular-nums">
                                <Eye className="w-3 h-3 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                                {post.viewsCount.toLocaleString()}
                            </span>
                        )}
                        <BlogShareActions title={post.title} slug={post.slug} />
                    </div>
                </div>

                {/* Cover Image */}
                <div className="relative aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-[var(--bg-surface)] rounded-2xl mb-6 border border-[var(--border-subtle)]">
                    <img
                        src={coverUrl}
                        alt={post.title}
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* Article Body */}
                <article className="bg-[var(--bg-surface)] rounded-2xl p-6 sm:p-10 border border-[var(--border-subtle)] mb-8">
                    <div className="max-w-2xl mx-auto">
                        {renderMarkdown(post.content)}
                    </div>
                </article>

                {/* Inline Kanelijo Recommendation Card — Soft Sage */}
                <div className="rounded-2xl p-6 sm:p-8 bg-[#EEF3ED] dark:bg-[#192018] border border-[var(--border-subtle)] text-[var(--text-primary)] space-y-3">
                    <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#4B6B46] dark:text-[#81A97B]">
                        Direct Owner Contact · Zero Brokerage
                    </span>
                    <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                        Looking for verified rooms, PGs, or properties?
                    </h3>
                    <p className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed max-w-xl">
                        Kanelijo connects students, families, and tenants directly with checked owners.
                    </p>
                    <div className="pt-1 flex flex-wrap items-center gap-3">
                        <Link
                            href="/rooms"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white text-xs font-semibold transition-colors"
                        >
                            <Home className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Browse Verified Rooms</span>
                        </Link>
                        <Link
                            href="/properties"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--bg-surface)] hover:border-[var(--text-primary)] text-[var(--text-primary)] border border-[var(--border-strong)] text-xs font-semibold transition-colors"
                        >
                            <span>Browse Properties</span>
                        </Link>
                    </div>
                </div>

                {/* Bottom Navigation & Related Stories */}
                <div className="pt-8 space-y-5">
                    <div>
                        <Link
                            href="/blog"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                        >
                            <ArrowLeft className="w-3.5 h-3.5 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                            <span>Back to Gazette</span>
                        </Link>
                    </div>

                    {relatedPosts.length > 0 && (
                        <div className="space-y-3 pt-4 border-t border-[var(--border-subtle)]">
                            <p className="text-xs font-semibold tracking-wider uppercase text-[var(--text-secondary)]">
                                More from the Gazette
                            </p>
                            <div className="space-y-2.5">
                                {relatedPosts.map(rp => (
                                    <article
                                        key={rp.slug}
                                        className="bg-[var(--bg-surface)] rounded-2xl p-3.5 border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors flex items-center justify-between gap-3 group"
                                    >
                                        <div className="flex-1 space-y-1 min-w-0">
                                            <span className="text-[11px] font-semibold text-[#B24B2B] dark:text-[#E07A5B]">
                                                {rp.category || 'Guides'}
                                            </span>
                                            <h4 className="text-[15px] font-semibold text-[var(--text-primary)] leading-snug line-clamp-2 group-hover:text-[#B24B2B] dark:group-hover:text-[#E07A5B] transition-colors">
                                                <Link href={`/blog/${rp.slug}`}>
                                                    {rp.title}
                                                </Link>
                                            </h4>
                                            <div className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)] tabular-nums">
                                                <span>{rp.authorName || 'Editorial'}</span>
                                                <span>•</span>
                                                <span>{rp.readTime}</span>
                                            </div>
                                        </div>

                                        <Link href={`/blog/${rp.slug}`} className="shrink-0 w-24 h-20 bg-[var(--bg-canvas)] rounded-xl overflow-hidden border border-[var(--border-subtle)]">
                                            <img
                                                src={rp.coverImage}
                                                alt={rp.title}
                                                className="w-full h-full object-cover"
                                            />
                                        </Link>
                                    </article>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

            </main>

            <div className="mt-16">
                <Footer />
            </div>
        </div>
    )
}
