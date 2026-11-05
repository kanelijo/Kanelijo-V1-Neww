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

    // Find featured / top lead post
    const leadPost = useMemo(() => {
        return filteredPosts.find(p => p.isFeatured) || filteredPosts[0]
    }, [filteredPosts])

    // Secondary stories (excluding lead post if present)
    const secondaryPosts = useMemo(() => {
        if (!leadPost) return []
        return filteredPosts.filter(p => p.slug !== leadPost.slug)
    }, [filteredPosts, leadPost])

    return (
        <div className="space-y-6 sm:space-y-8">
            
            {/* Category Navigation Bar & Search in Kanelijo Block Style */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-2">
                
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
                                        ? 'bg-[#E83A30] text-white shadow-sm shadow-[#E83A30]/25'
                                        : 'bg-white text-stone-600 border border-stone-200/80 hover:bg-stone-50 hover:text-stone-900 shadow-2xs'
                                }`}
                            >
                                {cat}
                            </button>
                        )
                    })}
                </nav>

                {/* Clean Rounded-Full Search Input */}
                <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search stories & guides..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-8 py-2 bg-white border border-stone-200/80 rounded-full text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#E83A30] focus:ring-2 focus:ring-[#E83A30]/15 transition-all shadow-2xs"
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

            {/* Section Banner with Kanelijo Accent Pill (The News Web Feel) */}
            <div className="relative my-4 text-center">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-stone-200" />
                </div>
                <div className="relative inline-block bg-[#FAF9F6] px-4">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FDECE7] text-[#D95338] text-[11px] sm:text-xs font-black uppercase tracking-wider shadow-2xs">
                        <Sparkles className="w-3 h-3 text-[#E83A30]" />
                        {selectedCategory === 'All' ? 'Real Estate & Student Living' : selectedCategory}
                    </span>
                </div>
            </div>

            {/* Articles Feed */}
            {filteredPosts.length > 0 ? (
                <div className="space-y-6 sm:space-y-8">

                    {/* LEAD STORY (The Hindu Layout + Kanelijo Curve & Block Style) */}
                    {leadPost && (
                        <article className="bg-white rounded-3xl p-5 sm:p-7 border border-stone-200/80 shadow-2xs hover:shadow-xs transition-all duration-300 group">
                            
                            {/* 1. Category Pill & Headline on Top */}
                            <div className="space-y-2 mb-3.5">
                                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FDECE7] text-[#D95338] text-[10px] font-black uppercase tracking-wider">
                                    {leadPost.category || 'Guides'}
                                </span>
                                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#111111] leading-[1.2] group-hover:text-[#E83A30] transition-colors">
                                    <Link href={`/blog/${leadPost.slug}`} className="block">
                                        {leadPost.title}
                                    </Link>
                                </h2>
                            </div>

                            {/* 2. Cover Image Below Headline with Kanelijo Curves */}
                            <Link href={`/blog/${leadPost.slug}`} className="block relative aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-stone-100 rounded-2xl sm:rounded-3xl mb-4 shadow-2xs">
                                <img
                                    src={leadPost.coverImage}
                                    alt={leadPost.title}
                                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500 ease-out"
                                />
                                {leadPost.isFeatured && (
                                    <div className="absolute top-3 left-3 bg-[#E83A30] text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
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
                                    <div className="w-8 h-8 rounded-full bg-[#FDECE7] text-[#D95338] flex items-center justify-center font-black text-xs shadow-2xs">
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
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111111] hover:bg-[#E83A30] text-white text-xs font-bold transition-all shadow-xs group-hover:shadow-md"
                                >
                                    <span>Read Story</span>
                                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>

                        </article>
                    )}

                    {/* SECONDARY STORIES (Mobile: Kanelijo Row Blocks | Desktop: 3-Col Broadsheet Grid) */}
                    {secondaryPosts.length > 0 && (
                        <div className="space-y-4">
                            
                            {/* Mobile View: High-Density Card Row Feed with Kanelijo Curves */}
                            <div className="block sm:hidden space-y-3">
                                {secondaryPosts.map(post => (
                                    <article
                                        key={post.slug}
                                        className="bg-white rounded-2xl p-3.5 border border-stone-200/80 shadow-2xs hover:shadow-xs transition-all flex items-center justify-between gap-3 group"
                                    >
                                        <div className="flex-1 space-y-1 min-w-0">
                                            <span className="inline-block px-2 py-0.5 rounded-full bg-[#FDECE7] text-[#D95338] text-[9px] font-black uppercase tracking-wider">
                                                {post.category}
                                            </span>
                                            <h3 className="font-bold text-[14px] text-stone-900 leading-snug line-clamp-2 group-hover:text-[#E83A30] transition-colors">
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

                                        <Link href={`/blog/${post.slug}`} className="shrink-0 w-24 h-20 bg-stone-100 rounded-xl overflow-hidden relative shadow-2xs">
                                            <img
                                                src={post.coverImage}
                                                alt={post.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </Link>
                                    </article>
                                ))}
                            </div>

                            {/* Desktop / Tablet View: 3-Column Broadsheet Grid with Kanelijo Cards */}
                            <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {secondaryPosts.map(post => (
                                    <article
                                        key={post.slug}
                                        className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
                                    >
                                        <div>
                                            {/* Category & Headline First */}
                                            <div className="mb-2">
                                                <span className="px-2.5 py-0.5 rounded-full bg-[#FDECE7] text-[#D95338] text-[10px] font-black uppercase tracking-wider">
                                                    {post.category}
                                                </span>
                                            </div>

                                            <h3 className="text-lg font-bold text-[#111111] leading-[1.3] group-hover:text-[#E83A30] transition-colors mb-3">
                                                <Link href={`/blog/${post.slug}`}>
                                                    {post.title}
                                                </Link>
                                            </h3>

                                            {/* Image Below Headline with Kanelijo Curves */}
                                            <Link href={`/blog/${post.slug}`} className="block relative aspect-[16/10] overflow-hidden bg-stone-100 rounded-2xl mb-3 shadow-2xs">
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
                                        <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500 font-semibold">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-[#FDECE7] text-[#D95338] flex items-center justify-center font-bold text-[10px]">
                                                    {(post.authorName || 'K')[0]}
                                                </div>
                                                <span className="truncate max-w-[130px] text-stone-800">{post.authorName}</span>
                                            </div>
                                            <span className="text-stone-400">{post.readTime}</span>
                                        </div>
                                    </article>
                                ))}
                            </div>

                        </div>
                    )}

                </div>
            ) : (
                <div className="py-16 text-center bg-white rounded-3xl border border-stone-200/80 shadow-2xs space-y-3">
                    <h3 className="text-xl font-bold text-stone-900">No matching stories found</h3>
                    <p className="text-stone-500 text-xs">
                        Try resetting your search query or picking another section.
                    </p>
                    <button
                        onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                        className="px-4 py-2 bg-[#111111] text-white text-xs font-bold rounded-full hover:bg-[#E83A30] transition-colors"
                    >
                        Reset Sections
                    </button>
                </div>
            )}

            {/* Bottom Platform CTA - Signature Kanelijo Card Block */}
            <div className="rounded-3xl bg-gradient-to-br from-[#1c1917] via-[#292524] to-[#1c1917] text-white p-6 sm:p-8 relative overflow-hidden shadow-md">
                <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-8 translate-y-8">
                    <Home className="w-64 h-64 text-white" />
                </div>
                <div className="relative z-10 max-w-xl space-y-3">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#E83A30]/20 text-[#F0994E] border border-[#E83A30]/30 text-[10px] sm:text-[11px] font-black uppercase tracking-wider">
                        Zero Brokerage Promise
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                        Looking for a verified student room or PG in Sehore?
                    </h3>
                    <p className="text-stone-300 text-xs sm:text-sm leading-relaxed">
                        Skip high broker commissions, hidden maintenance fees, and fake photos. Explore verified rooms with direct owner contact numbers.
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                        <Link
                            href="/rooms"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E83A30] hover:bg-[#d03326] text-white text-xs font-bold transition-all shadow-sm"
                        >
                            <Home className="w-3.5 h-3.5" />
                            <span>Browse Verified Rooms</span>
                        </Link>
                        <Link
                            href="/list-room"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold transition-all"
                        >
                            <Building2 className="w-3.5 h-3.5" />
                            <span>List Your Room Free</span>
                        </Link>
                    </div>
                </div>
            </div>

        </div>
    )
}
