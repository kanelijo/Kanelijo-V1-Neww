import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBlogPostBySlug, getBlogPosts } from '@/lib/blogs'
import { ArrowLeft, ChevronRight, Eye, Home } from 'lucide-react'
import Footer from '@/components/layout/Footer'
import BlogViewTracker from '@/components/blog/BlogViewTracker'
import BlogShareActions from '@/components/blog/BlogShareActions'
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

// Newspaper Markdown parser with editorial serif typography
function renderMarkdown(content: string) {
    if (!content) return null
    return content.split('\n').map((line, idx) => {
        const trimmed = line.trim()
        if (!trimmed) return <div key={idx} className="h-3" />

        if (trimmed.startsWith('## ')) {
            return (
                <h2 key={idx} className="text-xl sm:text-2xl font-serif font-bold text-[#111111] mt-8 mb-3 tracking-tight leading-snug">
                    {trimmed.replace('## ', '')}
                </h2>
            )
        }

        if (trimmed.startsWith('### ')) {
            return (
                <h3 key={idx} className="text-lg sm:text-xl font-serif font-bold text-stone-900 mt-6 mb-2 tracking-tight">
                    {trimmed.replace('### ', '')}
                </h3>
            )
        }

        if (trimmed.startsWith('- ')) {
            return (
                <ul key={idx} className="list-disc pl-5 mb-3 space-y-1">
                    <li className="text-stone-800 leading-relaxed text-[16px] sm:text-[18px] font-serif">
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
                    <li className="text-stone-800 leading-relaxed text-[16px] sm:text-[18px] font-serif">
                        <strong className="text-stone-900 font-bold">{num}.</strong> {cleanText}
                    </li>
                </ol>
            )
        }

        return (
            <p key={idx} className="text-stone-900 leading-[1.85] text-[17px] sm:text-[19px] mb-4 font-serif font-normal">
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
        <div className="bg-[#FAF9F6] min-h-screen text-[#1A1A1A] selection:bg-[#8B0000] selection:text-white pb-16 font-sans">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
            
            {/* Reading progress bar */}
            <BlogViewTracker slug={post.slug} />

            {/* Breadcrumb Path (The Hindu Style) */}
            <div className="border-b border-stone-200 bg-white">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 py-2 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                    <nav className="flex items-center gap-1.5 flex-wrap">
                        <Link href="/" className="hover:text-stone-900 transition-colors">HOME</Link>
                        <span>/</span>
                        <Link href="/blog" className="hover:text-stone-900 transition-colors">THE GAZETTE</Link>
                        <span>/</span>
                        <span className="text-[#8B0000] font-bold">{post.category || 'GUIDES'}</span>
                    </nav>
                </div>
            </div>

            {/* Main Article Container */}
            <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8">
                
                {/* 1. Article Headline (H1 on top) */}
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#111111] leading-[1.2] tracking-tight mb-3">
                    {post.title}
                </h1>

                {/* 2. Standfirst / Subtitle / Excerpt (Directly under Headline) */}
                {post.excerpt && (
                    <p className="text-[16px] sm:text-xl text-stone-700 leading-relaxed font-serif sm:font-sans mb-4 font-normal">
                        {post.excerpt}
                    </p>
                )}

                {/* 3. Metadata Bar (The Hindu Style) */}
                <div className="py-2.5 border-y border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-600 mb-4">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[#8B0000] font-bold uppercase tracking-wider">
                            Updated –
                        </span>
                        <span className="text-stone-700">{formattedDate} IST</span>
                        <span>•</span>
                        <span className="font-bold uppercase tracking-wider text-stone-900">
                            By {post.authorName || 'Kanelijo Editorial'}
                        </span>
                        {post.viewsCount > 0 && (
                            <>
                                <span>•</span>
                                <span className="flex items-center gap-1 text-stone-500">
                                    <Eye className="w-3.5 h-3.5 text-[#8B0000]" />
                                    {post.viewsCount.toLocaleString()} reads
                                </span>
                            </>
                        )}
                    </div>
                    <BlogShareActions title={post.title} slug={post.slug} />
                </div>

                {/* 4. Full-Width Edge-to-Edge Hero Image on Mobile */}
                <div className="relative aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-stone-100 mb-6 -mx-4 sm:mx-0 border-y sm:border border-stone-200">
                    <img
                        src={coverUrl}
                        alt={post.title}
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* 5. Article Body Text (Traditional Newspaper Reading Experience) */}
                <article className="border-b border-stone-300 pb-10">
                    {renderMarkdown(post.content)}
                </article>

                {/* 6. Inline Kanelijo Recommendation Box */}
                <div className="my-8 p-5 sm:p-6 border-2 border-stone-900 bg-white text-stone-900 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B0000]">
                        Direct Owner Contact • 0% Brokerage
                    </span>
                    <h3 className="text-lg sm:text-xl font-serif font-bold text-[#111111]">
                        Need a verified student room or PG in Sehore?
                    </h3>
                    <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                        Kanelijo lists student-ready rooms with verified photos, exact locations, and direct landlord phone numbers.
                    </p>
                    <div className="pt-2">
                        <Link
                            href="/rooms"
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#8B0000] hover:bg-[#6e0000] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                        >
                            <Home className="w-3.5 h-3.5" />
                            <span>Browse Verified Rooms</span>
                        </Link>
                    </div>
                </div>

                {/* 7. Bottom Navigation & Related Stories */}
                <div className="pt-4 space-y-8">
                    <div className="flex items-center justify-between border-b border-stone-200 pb-4">
                        <Link
                            href="/blog"
                            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-700 hover:text-[#8B0000] transition-colors"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" /> Back to Gazette
                        </Link>
                        <span className="text-xs text-stone-400">Share this story</span>
                    </div>

                    {/* Related Stories Feed */}
                    {relatedPosts.length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-serif font-bold text-[#8B0000] uppercase tracking-wide">
                                More from The Gazette
                            </h3>
                            <div className="divide-y divide-stone-200">
                                {relatedPosts.map(rp => (
                                    <article key={rp.slug} className="py-3.5 flex items-start justify-between gap-3 group">
                                        <div className="flex-1 space-y-1">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B0000]">
                                                {rp.category || 'Guides'}
                                            </span>
                                            <h4 className="font-serif font-bold text-[15px] sm:text-base text-[#111111] leading-snug line-clamp-2 group-hover:text-[#8B0000] transition-colors">
                                                <Link href={`/blog/${rp.slug}`}>
                                                    {rp.title}
                                                </Link>
                                            </h4>
                                            <div className="flex items-center gap-2 text-[10px] text-stone-400 uppercase tracking-wider">
                                                <span>{rp.authorName || 'Editorial'}</span>
                                                <span>•</span>
                                                <span>{rp.readTime}</span>
                                            </div>
                                        </div>
                                        <Link href={`/blog/${rp.slug}`} className="shrink-0 w-24 h-18 bg-stone-100 overflow-hidden relative">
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
