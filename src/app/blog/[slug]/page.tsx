import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { formatTimeAgo, formatFullDateTime, isRecentPost } from '@/lib/blogs'
import { getBlogPostBySlug, getBlogPosts } from '@/lib/blogs-server'
import { ArrowLeft, ChevronRight, Eye, Home } from 'lucide-react'
import Footer from '@/components/layout/Footer'
import BlogViewTracker from '@/components/blog/BlogViewTracker'
import BlogShareActions from '@/components/blog/BlogShareActions'
import BlogTimeAgo from '@/components/blog/BlogTimeAgo'
import { Metadata } from 'next'

interface Props {
    params: {
        slug: string
    }
}

// Force dynamic SSR + allow dynamic on-demand slugs
export const dynamic = 'force-dynamic'
export const dynamicParams = true
export const revalidate = 60

// Dynamic SEO metadata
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
            alternates: { canonical: `https://kanelijo.com/blog/${post.slug}` },
            openGraph: {
                title: `${post.title} | The Kanelijo Gazette`,
                description: post.excerpt,
                url: `https://kanelijo.com/blog/${post.slug}`,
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

// Helper to parse inline bold (**text**), italics (*text*), and links, highlighting bold in yellow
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
            // **bold** text highlighted with vivid stationery yellow background
            elements.push(
                <mark
                    key={match.index}
                    className="bg-[#FEF08A] text-stone-900 font-bold px-1.5 py-0.5 rounded-xs shadow-2xs mx-0.5 inline tracking-tight"
                >
                    {match[2]}
                </mark>
            )
        } else if (match[3]) {
            // *italic*
            elements.push(
                <em key={match.index} className="italic text-stone-700">
                    {match[3]}
                </em>
            )
        } else if (match[4] && match[5]) {
            // [text](url)
            elements.push(
                <a
                    key={match.index}
                    href={match[5]}
                    className="text-[#E05A38] font-bold underline hover:text-black transition-colors"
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

// Markdown parser with clean sentence grouping, styled headings, and highlighted key takeaways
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

        // 1. Heading 2 (##)
        if (line.startsWith('## ')) {
            const headingText = line.replace(/^##\s+/, '')
            blocks.push(
                <h2
                    key={`h2-${i}`}
                    className="text-xl sm:text-2xl font-serif text-[#111111] font-bold mt-8 mb-4 tracking-tight leading-snug border-b border-stone-100 pb-2 flex items-center gap-2"
                >
                    <span className="w-1.5 h-5 rounded-full bg-[#E05A38] shrink-0" />
                    <span>{headingText}</span>
                </h2>
            )
            i++
            continue
        }

        // 2. Heading 3 (###)
        if (line.startsWith('### ')) {
            const headingText = line.replace(/^###\s+/, '')
            blocks.push(
                <h3
                    key={`h3-${i}`}
                    className="text-lg sm:text-xl font-serif text-stone-900 font-bold mt-6 mb-3 tracking-tight leading-snug flex items-center gap-2"
                >
                    <span className="w-1 h-3.5 rounded-full bg-amber-400 shrink-0" />
                    <span>{headingText}</span>
                </h3>
            )
            i++
            continue
        }

        // 3. Footnote / Source Reference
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
                    className="mt-8 p-4 bg-amber-50/80 border border-amber-200/90 rounded-xl flex items-start gap-3 text-xs sm:text-sm text-stone-800 shadow-2xs"
                >
                    <span className="text-lg shrink-0">📚</span>
                    <div className="space-y-0.5">
                        <span className="font-bold text-stone-900 uppercase tracking-wider text-[10px] block">
                            Verified Source &amp; Citations
                        </span>
                        <div className="text-stone-700 font-medium leading-relaxed">
                            {parseInline(cleanCitation)}
                        </div>
                    </div>
                </div>
            )
            i++
            continue
        }

        // 4. Bulleted List (* or -) - Group consecutive items into a single <ul>
        if (line.match(/^[-*]\s+/)) {
            const listItems: string[] = []
            while (i < rawLines.length && rawLines[i].trim().match(/^[-*]\s+/)) {
                listItems.push(rawLines[i].trim().replace(/^[-*]\s+/, ''))
                i++
            }
            blocks.push(
                <ul
                    key={`ul-${i}`}
                    className="list-disc pl-6 my-4 space-y-2.5 text-stone-800 text-[15px] sm:text-[17px] leading-relaxed marker:text-[#E05A38]"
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

        // 5. Numbered List (1., 2.) - Group consecutive items into a single <ol>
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
                    className="list-decimal pl-6 my-4 space-y-3 text-stone-800 text-[15px] sm:text-[17px] leading-relaxed marker:font-bold marker:text-stone-900"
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

        // 6. Normal Paragraph
        blocks.push(
            <p
                key={`p-${i}`}
                className="text-stone-800 leading-[1.85] text-[16px] sm:text-[18px] mb-5 font-normal tracking-normal"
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

    // Fetch related articles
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
        <div className="bg-[#FAF9F6] min-h-screen text-[#1A1A1A] selection:bg-[#E83A30] selection:text-white pb-20 -mt-14">
            {/* View Count Incrementer (Real, Unique Session Tracking) */}
            <BlogViewTracker slug={post.slug} />

            {/* Structured Data */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
            />

            {/* Top Navigation Bar with Newspaper Feel */}
            <nav className="sticky top-0 z-40 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-stone-200/80 px-4 sm:px-6 py-2.5">
                <div className="max-w-4xl mx-auto flex items-center justify-between text-xs font-medium text-stone-600">
                    <div className="flex items-center gap-1.5 truncate">
                        <Link href="/" className="font-brand font-extrabold tracking-tight text-stone-900 hover:text-[#E05A38] transition-colors text-sm">
                            Kanelijo
                        </Link>
                        <ChevronRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        <Link href="/blog" className="hover:text-black transition-colors text-stone-500 hover:underline">
                            Gazette
                        </Link>
                        <ChevronRight className="w-3.5 h-3.5 text-stone-400 shrink-0 hidden sm:inline" />
                        <span className="text-[#E05A38] font-bold truncate hidden sm:inline">
                            {post.category || 'Guides'}
                        </span>
                    </div>

                    <Link
                        href="/blog"
                        className="inline-flex items-center gap-1 text-[#E05A38] hover:text-black transition-colors font-bold shrink-0"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>All Stories</span>
                    </Link>
                </div>
            </nav>

            {/* Main Article Container */}
            <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-3 sm:pt-5">
                
                {/* 1. Article Headline (H1 on top - Homepage Font & Text Style) */}
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-serif text-[#111111] font-normal leading-[1.18] tracking-tight mb-3">
                    {post.title}
                </h1>

                {/* 2. Standfirst / Subtitle / Excerpt */}
                {post.excerpt && (
                    <p className="text-[15px] sm:text-lg text-stone-600 leading-relaxed font-normal mb-4">
                        {post.excerpt}
                    </p>
                )}

                {/* 3. Compact Author Card (Decreased Width + WhatsApp & Share Icons only) */}
                <div className="w-fit max-w-full inline-flex flex-wrap items-center gap-3 px-3.5 py-2 bg-white rounded-xl border border-stone-200/80 shadow-2xs mb-5">
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#FDECE7] text-[#D95338] flex items-center justify-center font-bold text-xs shadow-2xs">
                            {(post.authorName || 'K')[0].toUpperCase()}
                        </div>
                        <div>
                            <p className="text-stone-900 font-bold text-xs leading-none">{post.authorName || 'Kanelijo Editorial'}</p>
                            <div className="flex items-center gap-1.5 text-[10px] text-stone-400 mt-0.5">
                                {isRecentPost(post.publishedAt, 48) ? (
                                    <BlogTimeAgo 
                                        dateString={post.publishedAt}
                                        prefix="Latest • "
                                        className="text-[#E05A38] font-bold"
                                    />
                                ) : (
                                    <span 
                                        className="text-stone-500"
                                        title={`Published on ${formatFullDateTime(post.publishedAt)}`}
                                    >
                                        Updated {formattedDate}
                                    </span>
                                )}
                                <span>•</span>
                                <span>{post.readTime || '2 min read'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Subtle Vertical Divider */}
                    <span className="w-px h-5 bg-stone-200" />

                    {/* WhatsApp & Share Icon Actions */}
                    <div className="flex items-center gap-2">
                        {post.viewsCount > 0 && (
                            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold text-stone-500 bg-stone-50 px-2 py-0.5 rounded-full border border-stone-100">
                                <Eye className="w-3 h-3 text-[#E05A38]" />
                                {post.viewsCount.toLocaleString()}
                            </span>
                        )}
                        <BlogShareActions title={post.title} slug={post.slug} />
                    </div>
                </div>

                {/* 4. Hero Image with Reduced Curveness */}
                <div className="relative aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-stone-100 rounded-xl sm:rounded-2xl mb-6 shadow-xs border border-stone-200/60">
                    <img
                        src={coverUrl}
                        alt={post.title}
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* 5. Article Content Block with Reduced Curveness */}
                <div className="bg-white rounded-2xl p-5 sm:p-9 border border-stone-200/80 shadow-2xs mb-8">
                    <div className="max-w-2xl mx-auto space-y-4">
                        {renderMarkdown(post.content)}
                    </div>
                </div>

                {/* 6. Inline Kanelijo Recommendation Card */}
                <div className="rounded-2xl p-5 sm:p-7 bg-white border border-stone-200/80 shadow-2xs text-stone-900 space-y-2.5">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-[#FDECE7] text-[#D95338] text-[10px] font-black uppercase tracking-wider">
                        Direct Owner Contact • 0% Brokerage
                    </span>
                    <h3 className="text-xl font-serif text-[#111111] font-normal">
                        Looking for verified rooms, PGs, or properties in Sehore &amp; Bhopal?
                    </h3>
                    <p className="text-stone-600 text-xs sm:text-sm leading-relaxed max-w-xl">
                        Kanelijo connects students, families, and tenants directly with verified owners with zero broker fees.
                    </p>
                    <div className="pt-1 flex flex-wrap items-center gap-3">
                        <Link
                            href="/rooms"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] hover:bg-black text-white text-xs font-bold transition-all shadow-sm"
                        >
                            <Home className="w-3.5 h-3.5" />
                            <span>Browse Verified Rooms</span>
                        </Link>
                        <Link
                            href="/properties"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 text-xs font-bold transition-all shadow-2xs"
                        >
                            <span>Browse Plots &amp; Properties</span>
                        </Link>
                    </div>
                </div>

                {/* 7. Bottom Navigation & Related Stories */}
                <div className="pt-6 space-y-5">
                    <div className="flex items-center justify-between">
                        <Link
                            href="/blog"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-stone-200/80 text-xs font-bold text-stone-700 hover:text-[#E05A38] transition-colors shadow-2xs"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" /> Back to Gazette
                        </Link>
                    </div>

                    {/* Related Stories Feed */}
                    {relatedPosts.length > 0 && (
                        <div className="space-y-3 pt-3 border-t border-stone-200/80">
                            <p className="text-[10px] font-black tracking-widest uppercase text-stone-500">
                                MORE FROM THE GAZETTE
                            </p>
                            <div className="space-y-2.5">
                                {relatedPosts.map(rp => (
                                    <article
                                        key={rp.slug}
                                        className="bg-white rounded-xl p-3 border border-stone-200/80 shadow-2xs hover:shadow-xs transition-all flex items-center justify-between gap-3 group"
                                    >
                                        <div className="flex-1 space-y-1 min-w-0">
                                            <span className="text-[9px] font-black tracking-wider uppercase text-stone-400">
                                                {rp.category || 'Guides'}
                                            </span>
                                            <h4 className="font-serif text-[15px] text-[#111111] font-normal leading-snug line-clamp-2 group-hover:text-[#E05A38] transition-colors">
                                                <Link href={`/blog/${rp.slug}`}>
                                                    {rp.title}
                                                </Link>
                                            </h4>
                                            <div className="flex items-center gap-2 text-[10px] text-stone-400 font-medium">
                                                <span>{rp.authorName || 'Editorial'}</span>
                                                <span>•</span>
                                                <span>{rp.readTime}</span>
                                            </div>
                                        </div>

                                        <Link href={`/blog/${rp.slug}`} className="shrink-0 w-24 h-20 bg-stone-100 rounded-lg overflow-hidden relative shadow-2xs">
                                            <img
                                                src={rp.coverImage}
                                                alt={rp.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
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
