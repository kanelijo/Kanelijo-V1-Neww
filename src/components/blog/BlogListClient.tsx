'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Search, Home, Building2, Clock, Calendar, ArrowRight, Sparkles } from 'lucide-react'
import { BlogPost } from '@/lib/blogs'

interface Props {
    initialPosts: BlogPost[]
}

export default function BlogListClient({ initialPosts }: Props) {
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedCategory, setSelectedCategory] = useState<string>('All')

    // Extract all unique categories
    const categories = useMemo(() => {
        const set = new Set<string>()
        initialPosts.forEach(p => {
            if (p.category) set.add(p.category)
        })
        return ['All', ...Array.from(set)]
    }, [initialPosts])

    // Filter posts based on category and search query
    const filteredPosts = useMemo(() => {
        return initialPosts.filter(post => {
            const matchesCat = selectedCategory === 'All' || post.category.toLowerCase() === selectedCategory.toLowerCase()
            const q = searchQuery.toLowerCase().trim()
            if (!q) return matchesCat

            const matchesText = 
                post.title.toLowerCase().includes(q) ||
                post.excerpt.toLowerCase().includes(q) ||
                post.category.toLowerCase().includes(q) ||
                (post.tags && post.tags.some(t => t.toLowerCase().includes(q)))

            return matchesCat && matchesText
        })
    }, [initialPosts, selectedCategory, searchQuery])

    // Find lead post
    const leadPost = useMemo(() => {
        return filteredPosts.find(p => p.isFeatured) || filteredPosts[0]
    }, [filteredPosts])

    // Secondary stories (excluding lead post)
    const secondaryPosts = useMemo(() => {
        if (!leadPost) return []
        return filteredPosts.filter(p => p.slug !== leadPost.slug)
    }, [filteredPosts, leadPost])

    return (
        <div className="space-y-6 sm:space-y-8">
            
            {/* Category Navigation Bar & Search in Homepage Style */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-1">
                
                {/* Horizontal Category Pills */}
                <nav className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                    {categories.map(cat => {
                        const isActive = selectedCategory === cat
                        return (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider shrink-0 transition-all cursor-pointer ${
                                    isActive
                                        ? 'bg-[#111111] text-white shadow-xs'
                                        : 'bg-white text-stone-600 border border-stone-200/80 hover:bg-stone-50 hover:text-stone-900 shadow-2xs'
                                }`}
                            >
                                {cat}
                            </button>
                        )
                    })}
                </nav>

                {/* Clean Search Input */}
                <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search stories & guides..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-8 py-2 bg-white border border-stone-200/80 rounded-full text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-stone-900 focus:ring-1 focus:ring-stone-900 transition-all shadow-2xs"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-800"
                        >
                            ✕
                        </button>
                    )}
                </div>

            </div>

            {/* Section Rule Header */}
            <div className="relative my-4 text-center">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-stone-200" />
                </div>
                <div className="relative inline-block bg-[#FAF9F6] px-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#FDECE7] text-[#D95338] text-[10px] sm:text-[11px] font-black uppercase tracking-wider shadow-2xs">
                        <Sparkles className="w-3 h-3 text-[#E05A38]" />
                        {selectedCategory === 'All' ? 'Real Estate & Student Living' : selectedCategory}
                    </span>
                </div>
            </div>

            {/* Articles Feed */}
            {filteredPosts.length > 0 ? (
                <div className="space-y-6 sm:space-y-8">

                    {/* LEAD STORY (Headline First -> Image -> Excerpt) */}
                    {leadPost && (
                        <article className="bg-white rounded-2xl p-5 sm:p-7 border border-stone-200/80 shadow-2xs hover:shadow-xs transition-all duration-300 group">
                            
                            {/* 1. Category Eyebrow & Headline on Top */}
                            <div className="space-y-1.5 mb-3">
                                <p className="text-[10px] font-black tracking-widest uppercase text-stone-500">
                                    {leadPost.category || 'GUIDES'}
                                </p>
                                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif text-[#111111] font-normal leading-[1.2] group-hover:text-[#E05A38] transition-colors">
                                    <Link href={`/blog/${leadPost.slug}`} className="block">
                                        {leadPost.title}
                                    </Link>
                                </h2>
                            </div>

                            {/* 2. Cover Image with Reduced Curveness */}
                            <Link href={`/blog/${leadPost.slug}`} className="block relative aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-stone-100 rounded-xl mb-4 shadow-2xs">
                                <img
                                    src={leadPost.coverImage}
                                    alt={leadPost.title}
                                    className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-500 ease-out"
                                />
                                {leadPost.isFeatured && (
                                    <div className="absolute top-3 left-3 bg-[#111111] text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
                                        Top Story
                                    </div>
                                )}
                            </Link>

                            {/* 3. Excerpt Text Below Image */}
                            <p className="text-[14px] sm:text-base text-stone-600 leading-relaxed mb-4 line-clamp-3 sm:line-clamp-none">
                                {leadPost.excerpt}
                            </p>

                            {/* 4. Byline & Action Bar */}
                            <div className="pt-3.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-7 h-7 rounded-full bg-[#FDECE7] text-[#D95338] flex items-center justify-center font-bold text-xs shadow-2xs">
                                        {(leadPost.authorName || 'K')[0].toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="text-stone-900 font-bold text-xs">{leadPost.authorName || 'Kanelijo Editorial'}</p>
                                        <div className="flex items-center gap-2 text-[10px] text-stone-400 font-medium">
                                            <span>{leadPost.readTime || '2 min read'}</span>
                                            {leadPost.publishedAt && (
                                                <>
                                                    <span>•</span>
                                                    <span>{new Date(leadPost.publishedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <Link
                                    href={`/blog/${leadPost.slug}`}
                                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#111111] hover:bg-[#E05A38] text-white text-xs font-bold transition-all shadow-xs"
                                >
                                    <span>Read Story</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>

                        </article>
                    )}

                    {/* SECONDARY STORIES (Mobile News Rows | Desktop 3-Col Grid) */}
                    {secondaryPosts.length > 0 && (
                        <div className="space-y-4">
                            
                            {/* Mobile View: High-Density Card Row Feed */}
                            <div className="block sm:hidden space-y-3">
                                {secondaryPosts.map(post => (
                                    <article
                                        key={post.slug}
                                        className="bg-white rounded-xl p-3 border border-stone-200/80 shadow-2xs hover:shadow-xs transition-all flex items-center justify-between gap-3 group"
                                    >
                                        <div className="flex-1 space-y-1 min-w-0">
                                            <span className="text-[9px] font-black tracking-wider uppercase text-stone-400">
                                                {post.category}
                                            </span>
                                            <h3 className="font-serif text-[15px] text-[#111111] font-normal leading-snug line-clamp-2 group-hover:text-[#E05A38] transition-colors">
                                                <Link href={`/blog/${post.slug}`}>
                                                    {post.title}
                                                </Link>
                                            </h3>
                                            <div className="flex items-center gap-2 text-[10px] text-stone-400 font-medium pt-0.5">
                                                <span className="font-semibold text-stone-700">{post.authorName || 'Editorial'}</span>
                                                <span>•</span>
                                                <span>{post.readTime}</span>
                                            </div>
                                        </div>

                                        <Link href={`/blog/${post.slug}`} className="shrink-0 w-24 h-20 bg-stone-100 rounded-lg overflow-hidden relative shadow-2xs">
                                            <img
                                                src={post.coverImage}
                                                alt={post.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </Link>
                                    </article>
                                ))}
                            </div>

                            {/* Desktop View: 3-Column Grid */}
                            <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {secondaryPosts.map(post => (
                                    <article
                                        key={post.slug}
                                        className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
                                    >
                                        <div>
                                            {/* Category & Headline First */}
                                            <div className="mb-1.5">
                                                <span className="text-[10px] font-black tracking-widest uppercase text-stone-400">
                                                    {post.category}
                                                </span>
                                            </div>

                                            <h3 className="text-lg font-serif text-[#111111] font-normal leading-[1.3] group-hover:text-[#E05A38] transition-colors mb-3">
                                                <Link href={`/blog/${post.slug}`}>
                                                    {post.title}
                                                </Link>
                                            </h3>

                                            {/* Image Below Headline with Reduced Curveness */}
                                            <Link href={`/blog/${post.slug}`} className="block relative aspect-[16/10] overflow-hidden bg-stone-100 rounded-xl mb-3 shadow-2xs">
                                                <img
                                                    src={post.coverImage}
                                                    alt={post.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                                                />
                                            </Link>

                                            {/* Excerpt Below Image */}
                                            <p className="text-stone-500 text-xs sm:text-sm leading-relaxed line-clamp-2 mb-4">
                                                {post.excerpt}
                                            </p>
                                        </div>

                                        {/* Byline at Bottom */}
                                        <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500 font-medium">
                                            <span className="truncate max-w-[130px] text-stone-700">By {post.authorName}</span>
                                            <span className="text-stone-400">{post.readTime}</span>
                                        </div>
                                    </article>
                                ))}
                            </div>

                        </div>
                    )}

                </div>
            ) : (
                <div className="py-16 text-center bg-white rounded-2xl border border-stone-200/80 shadow-2xs space-y-3">
                    <h3 className="text-lg font-serif text-stone-900 font-normal">No matching stories found</h3>
                    <p className="text-stone-500 text-xs">
                        Try resetting your search query or picking another section.
                    </p>
                    <button
                        onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                        className="px-4 py-2 bg-[#111111] text-white text-xs font-bold rounded-full hover:bg-stone-800 transition-colors"
                    >
                        Reset Sections
                    </button>
                </div>
            )}

            {/* Bottom Platform CTA - Matching Home Page Block Style */}
            <div className="rounded-2xl bg-white border border-stone-200/80 p-6 sm:p-8 shadow-xs text-stone-900 space-y-3">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="space-y-1 text-center sm:text-left">
                        <p className="text-xs font-black tracking-widest uppercase text-stone-500">
                            ZERO BROKERAGE PROMISE
                        </p>
                        <h3 className="text-xl sm:text-2xl font-serif text-[#111111] font-normal leading-tight">
                            Looking for a verified student room or PG in Sehore?
                        </h3>
                        <p className="text-stone-500 text-xs sm:text-sm max-w-xl">
                            Skip high broker commissions, hidden maintenance fees, and fake photos. Explore verified rooms with direct owner contact numbers.
                        </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                        <Link
                            href="/rooms"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] hover:bg-black text-white text-xs font-bold transition-all shadow-sm"
                        >
                            <Home className="w-3.5 h-3.5" />
                            <span>Explore Rooms</span>
                        </Link>
                        <Link
                            href="/list-room"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-stone-50 text-stone-900 border border-stone-200 text-xs font-bold transition-all shadow-2xs"
                        >
                            <Building2 className="w-3.5 h-3.5" />
                            <span>List Your Room</span>
                        </Link>
                    </div>
                </div>
            </div>

        </div>
    )
}
