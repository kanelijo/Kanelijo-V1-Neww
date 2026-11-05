import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBlogPostBySlug, getBlogPosts } from '@/lib/blogs'
import { ArrowLeft, Calendar, Clock, ChevronRight, Eye, Sparkles } from 'lucide-react'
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
                title: 'Article Not Found | Kanelijo Blog',
                description: 'The requested student housing guide or article could not be found.',
            }
        }

        const cover = post.coverImage || 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'

        return {
            title: `${post.title} — Kanelijo`,
            description: post.excerpt,
            alternates: { canonical: `https://kanelijo.com/blog/${post.slug}` },
            openGraph: {
                title: `${post.title} | Kanelijo`,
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
            title: 'Kanelijo Blog — Student Living Guides',
        }
    }
}

// Markdown parser helper with editorial styling
function renderMarkdown(content: string) {
    if (!content) return null
    return content.split('\n').map((line, idx) => {
        const trimmed = line.trim()
        if (!trimmed) return <div key={idx} className="h-4" />

        if (trimmed.startsWith('## ')) {
            return (
                <h2 key={idx} className="text-2xl sm:text-3xl font-serif text-[#111111] font-normal mt-10 mb-4 tracking-tight leading-snug">
                    {trimmed.replace('## ', '')}
                </h2>
            )
        }

        if (trimmed.startsWith('### ')) {
            return (
                <h3 key={idx} className="text-xl sm:text-2xl font-serif text-[#111111] font-normal mt-8 mb-3 tracking-tight">
                    {trimmed.replace('### ', '')}
                </h3>
            )
        }

        if (trimmed.startsWith('- ')) {
            return (
                <ul key={idx} className="list-disc pl-6 mb-3 space-y-1">
                    <li className="text-stone-700 leading-relaxed text-base font-normal">
                        {trimmed.replace('- ', '')}
                    </li>
                </ul>
            )
        }

        if (trimmed.match(/^\d+\.\s/)) {
            const cleanText = trimmed.replace(/^\d+\.\s/, '')
            const num = trimmed.match(/^\d+/)?.[0]
            return (
                <ol key={idx} className="list-decimal pl-6 mb-3 space-y-1">
                    <li className="text-stone-700 leading-relaxed text-base font-normal">
                        <strong className="text-stone-900 font-bold">{num}.</strong> {cleanText}
                    </li>
                </ol>
            )
        }

        return (
            <p key={idx} className="text-stone-700 leading-relaxed text-base sm:text-lg mb-5 font-normal">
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

    // Fetch related articles safely
    let relatedPosts: any[] = []
    try {
        const allPosts = await getBlogPosts()
        relatedPosts = allPosts.filter(p => p.slug !== post.slug).slice(0, 2)
    } catch {
        // non-blocking
    }

    const coverUrl = post.coverImage || 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'
    const authorInitials = (post.authorName && post.authorName.trim().length > 0) ? post.authorName.trim()[0].toUpperCase() : 'K'
    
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
        <div className="bg-[#FAF9F6] min-h-screen text-[#1A1A1A] selection:bg-[#E86043] selection:text-white pb-16">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
            
            {/* Real-time reading progress bar & view telemetry */}
            <BlogViewTracker slug={post.slug} />

            {/* Breadcrumb Navigation */}
            <div className="pt-6 sm:pt-8 pb-4 border-b border-stone-200/50">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <nav className="flex items-center gap-2 text-xs font-bold text-stone-400">
                        <Link href="/" className="hover:text-stone-700 transition-colors">Home</Link>
                        <ChevronRight className="w-3.5 h-3.5" />
                        <Link href="/blog" className="hover:text-stone-700 transition-colors">Blog</Link>
                        <ChevronRight className="w-3.5 h-3.5" />
                        <span className="text-stone-700 truncate max-w-[200px] sm:max-w-md">{post.title}</span>
                    </nav>
                </div>
            </div>

            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
                
                {/* Article Header */}
                <header className="space-y-6">
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="px-3.5 py-1 rounded-full bg-[#FDECE7] text-[#D95338] text-[11px] font-black uppercase tracking-wider">
                            {post.category || 'Guides'}
                        </span>
                        {post.isFeatured && (
                            <span className="px-3 py-1 rounded-full bg-[#E83A30] text-white text-[11px] font-bold flex items-center gap-1 shadow-2xs">
                                <Sparkles className="w-3 h-3" /> Featured Article
                            </span>
                        )}
                    </div>

                    <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif text-[#111111] font-normal tracking-tight leading-[1.14]">
                        {post.title}
                    </h1>

                    {post.excerpt && (
                        <p className="text-stone-600 text-lg sm:text-xl leading-relaxed font-normal">
                            {post.excerpt}
                        </p>
                    )}

                    {/* Metadata Bar & Author */}
                    <div className="pt-6 border-t border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-full bg-[#FDECE7] text-[#D95338] flex items-center justify-center font-black text-base shadow-2xs">
                                {authorInitials}
                            </div>
                            <div>
                                <p className="text-stone-900 font-bold text-sm leading-tight">{post.authorName || 'Kanelijo Editorial'}</p>
                                <p className="text-stone-400 text-xs mt-0.5">{post.authorRole || 'Student Welfare'}</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-stone-500">
                            <span className="flex items-center gap-1.5">
                                <Calendar className="w-4 h-4 text-stone-400" />
                                {formattedDate}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1.5">
                                <Clock className="w-4 h-4 text-stone-400" />
                                {post.readTime || '2 min read'}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1.5 text-stone-700 bg-stone-100 px-2.5 py-1 rounded-full">
                                <Eye className="w-3.5 h-3.5 text-[#E83A30]" />
                                {(post.viewsCount || 1).toLocaleString()} reads
                            </span>
                        </div>
                    </div>
                </header>

                {/* Cover Image */}
                <div className="relative aspect-[16/9] rounded-[32px] overflow-hidden border border-stone-200/80 bg-stone-100 shadow-xs">
                    <img
                        src={coverUrl}
                        alt={post.title}
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* Social Share & Action Bar */}
                <BlogShareActions title={post.title} slug={post.slug} />

                {/* Article Content */}
                <div className="bg-white rounded-[36px] p-6 sm:p-12 border border-stone-200/80 shadow-xs">
                    <div className="max-w-2xl mx-auto">
                        {renderMarkdown(post.content)}
                    </div>

                    {/* Inline Platform Recommendation Box */}
                    <div className="mt-12 p-6 sm:p-8 rounded-[28px] bg-[#FAF9F6] border border-stone-200 text-center space-y-3">
                        <span className="text-[11px] font-black uppercase tracking-wider text-[#D95338]">
                            Direct Owner Contact • 0% Commission
                        </span>
                        <h4 className="text-xl sm:text-2xl font-serif text-[#111111] font-normal">
                            Need a verified room or PG near your college?
                        </h4>
                        <p className="text-stone-600 text-xs sm:text-sm max-w-md mx-auto">
                            Kanelijo lists student-ready rooms in Sehore with real photos, GPS locations, and direct landlord phone numbers.
                        </p>
                        <div className="pt-2">
                            <Link
                                href="/rooms"
                                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#E83A30] hover:bg-[#d03326] text-white text-xs font-bold transition-all shadow-sm"
                            >
                                <span>Find Rooms in Sehore</span>
                                <ChevronRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Bottom Back Button & Related Articles */}
                <div className="pt-8 space-y-8">
                    <div className="flex items-center justify-between">
                        <Link
                            href="/blog"
                            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-stone-700 hover:text-[#E83A30] transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" /> Back to All Articles
                        </Link>
                    </div>

                    {/* Related Articles */}
                    {relatedPosts.length > 0 && (
                        <div className="space-y-4 pt-6 border-t border-stone-200">
                            <h3 className="text-xl font-serif text-[#111111] font-normal">Related Reads</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {relatedPosts.map(rp => (
                                    <Link
                                        key={rp.slug}
                                        href={`/blog/${rp.slug}`}
                                        className="p-5 rounded-[28px] bg-white border border-stone-200/80 hover:border-stone-300 hover:shadow-xs transition-all flex flex-col justify-between group"
                                    >
                                        <div className="space-y-2">
                                            <span className="text-[10px] font-black uppercase tracking-wider text-[#D95338]">
                                                {rp.category || 'Guides'}
                                            </span>
                                            <h4 className="font-serif text-lg text-stone-900 group-hover:text-[#E83A30] transition-colors line-clamp-2">
                                                {rp.title}
                                            </h4>
                                            <p className="text-stone-500 text-xs line-clamp-2">
                                                {rp.excerpt}
                                            </p>
                                        </div>
                                        <span className="pt-4 text-xs font-bold text-[#E83A30] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                                            Read More ➜
                                        </span>
                                    </Link>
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
