import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BLOG_POSTS } from '../posts'
import { ArrowLeft, Calendar, User, Clock, ChevronRight } from 'lucide-react'
import Footer from '@/components/layout/Footer'
import Navbar from '@/components/layout/Navbar'
import { Metadata } from 'next'

interface Props {
    params: {
        slug: string
    }
}

// Generate static metadata for SEO optimization dynamically
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const post = BLOG_POSTS.find(p => p.slug === params.slug)
    if (!post) return {}

    return {
        title: `${post.title} | Kanelijo Blog`,
        description: post.excerpt,
        alternates: { canonical: `https://kanelijo.com/blog/${post.slug}` },
    }
}

// Generate static paths for rendering
export async function generateStaticParams() {
    return BLOG_POSTS.map(p => ({ slug: p.slug }))
}

// Markdown parser helper for rendering blog post content cleanly
function renderMarkdown(content: string) {
    return content.split('\n').map((line, idx) => {
        const trimmed = line.trim()
        if (!trimmed) return <div key={idx} className="h-4" />

        if (trimmed.startsWith('## ')) {
            return (
                <h2 key={idx} className="text-2xl font-black text-gray-900 mt-8 mb-4 tracking-tight">
                    {trimmed.replace('## ', '')}
                </h2>
            )
        }

        if (trimmed.startsWith('### ')) {
            return (
                <h3 key={idx} className="text-xl font-bold text-gray-900 mt-6 mb-3 tracking-tight">
                    {trimmed.replace('### ', '')}
                </h3>
            )
        }

        if (trimmed.startsWith('- ')) {
            return (
                <ul key={idx} className="list-disc pl-6 mb-3 space-y-1">
                    <li className="text-gray-600 leading-relaxed text-base font-normal">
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
                    <li className="text-gray-600 leading-relaxed text-base font-normal">
                        <strong>{num}.</strong> {cleanText}
                    </li>
                </ol>
            )
        }

        return (
            <p key={idx} className="text-gray-600 leading-relaxed text-base mb-4 font-normal">
                {trimmed}
            </p>
        )
    })
}

export default function BlogDetailPage({ params }: Props) {
    const post = BLOG_POSTS.find(p => p.slug === params.slug)
    if (!post) notFound()

    const articleJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        '@id': `https://kanelijo.com/blog/${post.slug}#blogposting`,
        headline: post.title,
        description: post.excerpt,
        image: post.coverImage,
        datePublished: post.publishDate,
        author: {
            '@type': 'Person',
            name: post.author,
        },
        publisher: {
            '@type': 'Organization',
            name: 'Kanelijo',
            logo: {
                '@type': 'ImageObject',
                url: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
            },
        },
    }

    return (
        <div className="flex flex-col min-h-screen bg-[#FAFAFA]">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
            <Navbar />
            <main className="flex-grow pt-24 pb-16">
                
                {/* Breadcrumbs */}
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
                        <Link href="/" className="hover:text-gray-600">Home</Link>
                        <ChevronRight className="w-3.5 h-3.5" />
                        <Link href="/blog" className="hover:text-gray-600">Blog</Link>
                        <ChevronRight className="w-3.5 h-3.5" />
                        <span className="text-gray-600 truncate">{post.title}</span>
                    </div>
                </div>

                <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                    
                    {/* Header */}
                    <div className="space-y-4">
                        <span className="px-3 py-1 bg-[#E83A30]/10 text-[#E83A30] border border-[#E83A30]/20 rounded-full text-xs font-black uppercase tracking-wider">
                            {post.category}
                        </span>
                        
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-950 tracking-tight leading-tight">
                            {post.title}
                        </h1>

                        <p className="text-gray-500 text-lg leading-relaxed font-normal">
                            {post.excerpt}
                        </p>

                        <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-gray-400 border-t border-gray-100">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-[#E83A30]/10 flex items-center justify-center text-[#E83A30] font-black">
                                    {post.author[0]}
                                </div>
                                <div>
                                    <p className="text-gray-800 font-bold leading-none">{post.author}</p>
                                    <p className="text-[10px] mt-0.5">{post.authorRole}</p>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-1.5 font-semibold">
                                <Calendar className="w-4 h-4 text-gray-300" />
                                {new Date(post.publishDate).toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })}
                            </div>

                            <div className="flex items-center gap-1.5 font-semibold">
                                <Clock className="w-4 h-4 text-gray-300" />
                                {post.readTime}
                            </div>
                        </div>
                    </div>

                    {/* Cover image */}
                    <div className="relative aspect-[2/1] rounded-3xl overflow-hidden shadow-sm border border-gray-100 bg-gray-100">
                        <img 
                            src={post.coverImage} 
                            alt={post.title}
                            className="w-full h-full object-cover"
                        />
                    </div>

                    {/* Markdown Body Content */}
                    <div className="prose prose-red max-w-none">
                        {renderMarkdown(post.content)}
                    </div>

                    {/* Bottom Back Button */}
                    <div className="pt-8 border-t border-gray-100">
                        <Link 
                            href="/blog"
                            className="inline-flex items-center gap-2 text-sm font-bold text-[#E83A30] hover:text-[#d03326] transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" /> Back to Blog Index
                        </Link>
                    </div>

                </article>
            </main>
            <Footer />
        </div>
    )
}
