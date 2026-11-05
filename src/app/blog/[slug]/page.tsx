import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBlogPostBySlug, getBlogPosts, formatTimeAgo, formatFullDateTime, isRecentPost } from '@/lib/blogs'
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

// Markdown parser with home-page inspired typography
function renderMarkdown(content: string) {
    if (!content) return null
    return content.split('\n').map((line, idx) => {
        const trimmed = line.trim()
        if (!trimmed) return <div key={idx} className="h-3" />

        if (trimmed.startsWith('## ')) {
            return (
                <h2 key={idx} className="text-xl sm:text-2xl font-serif text-[#111111] font-normal mt-8 mb-3 tracking-tight leading-snug">
                    {trimmed.replace('## ', '')}
                </h2>
            )
        }

        if (trimmed.startsWith('### ')) {
            return (
                <h3 key={idx} className="text-lg sm:text-xl font-serif text-stone-900 font-normal mt-6 mb-2 tracking-tight">
                    {trimmed.replace('### ', '')}
                </h3>
            )
        }

        if (trimmed.startsWith('- ')) {
            return (
                <ul key={idx} className="list-disc pl-5 mb-3 space-y-1">
                    <li className="text-stone-800 leading-relaxed text-[15px] sm:text-[17px]">
                        {trimmed.replace('- ', '')}
                    </li>
                </ul>
            )
        }

        if (trimmed.match(/^\d+\.\s/)) {
            const cleanText = trimmed.replace(/^\d+\.\s/, '')
            const num = trimmed.match(/^\d+/)?.[0]
            return (
                <ol key={idx} className="list-decimal pl-5 mb-3 space-y-1">
                    <li className="text-stone-800 leading-relaxed text-[15px] sm:text-[17px]">
                        <strong className="text-stone-900 font-bold">{num}.</strong> {cleanText}
                    </li>
                </ol>
            )
        }

        return (
            <p key={idx} className="text-stone-800 leading-[1.8] text-[16px] sm:text-[18px] mb-4 font-normal">
                {trimmed}
            </p>
        )
    })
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
            },
        },
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `https://kanelijo.com/blog/${post.slug}`,
        }
    }

    return (
        <div className="bg-[#FAF9F6] min-h-screen text-[#1A1A1A] selection:bg-[#E83A30] selection:text-white pb-16">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
            
            {/* Reading progress bar */}
            <BlogViewTracker slug={post.slug} />

            {/* Breadcrumb Pill Navigation */}
            <div className="pt-4 sm:pt-6">
                <div className="max-w-3xl mx-auto px-4 sm:px-6">
                    <nav className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-stone-200/80 shadow-2xs text-[10px] sm:text-[11px] font-black tracking-widest uppercase text-stone-500">
                        <Link href="/" className="hover:text-stone-900 transition-colors">Home</Link>
                        <ChevronRight className="w-3 h-3 text-stone-400" />
                        <Link href="/blog" className="hover:text-stone-900 transition-colors">The Gazette</Link>
                        <ChevronRight className="w-3 h-3 text-stone-400" />
                        <span className="text-[#E05A38]">{post.category || 'Guides'}</span>
                    </nav>
                </div>
            </div>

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
                        Need a verified student room or PG in Sehore?
                    </h3>
                    <p className="text-stone-600 text-xs sm:text-sm leading-relaxed max-w-xl">
                        Kanelijo lists student-ready rooms with verified photos, exact locations, and direct landlord phone numbers.
                    </p>
                    <div className="pt-1">
                        <Link
                            href="/rooms"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] hover:bg-black text-white text-xs font-bold transition-all shadow-sm"
                        >
                            <Home className="w-3.5 h-3.5" />
                            <span>Browse Verified Rooms</span>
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
