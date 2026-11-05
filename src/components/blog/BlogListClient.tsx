'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Search, Flame, Home, Building2, Clock, Calendar } from 'lucide-react'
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
            
            {/* Category Navigation Bar & Search */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-3 border-b border-stone-200">
                
                {/* Horizontal Category Tabs */}
                <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1">
                    {categories.map(cat => {
                        const isActive = selectedCategory === cat
                        return (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider shrink-0 transition-all border-b-2 cursor-pointer ${
                                    isActive
                                        ? 'border-[#B91C1C] text-[#B91C1C]'
                                        : 'border-transparent text-stone-600 hover:text-stone-900'
                                }`}
                            >
                                {cat}
                            </button>
                        )
                    })}
                </nav>

                {/* Clean Compact Search Input */}
                <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search stories & guides..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-7 py-1.5 bg-white border border-stone-300 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-stone-900 transition-colors"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-800"
                        >
                            ✕
                        </button>
                    )}
                </div>

            </div>

            {/* Section Double Rule Banner (The Hindu Style) */}
            <div className="relative my-4 text-center">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-b border-stone-300 h-1" />
                </div>
                <div className="relative inline-block bg-[#FAF9F6] px-4">
                    <span className="text-xl sm:text-2xl font-serif font-black text-[#8B0000] tracking-tight">
                        {selectedCategory === 'All' ? 'Real Estate & Student Living' : selectedCategory}
                    </span>
                </div>
            </div>

            {/* Articles Feed */}
            {filteredPosts.length > 0 ? (
                <div className="space-y-6 sm:space-y-10">

                    {/* LEAD STORY (The Hindu Layout: Headline -> Image -> Excerpt -> Byline) */}
                    {leadPost && (
                        <article className="border-b border-stone-300 pb-6 sm:pb-8 group">
                            
                            {/* 1. Headline on Top */}
                            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#111111] leading-[1.2] mb-3 group-hover:text-[#B91C1C] transition-colors">
                                <Link href={`/blog/${leadPost.slug}`} className="block">
                                    {leadPost.title}
                                </Link>
                            </h2>

                            {/* 2. Full-Width Clean Rectangular Image Directly Below Headline */}
                            <Link href={`/blog/${leadPost.slug}`} className="block relative aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-stone-100 mb-3 -mx-4 sm:mx-0">
                                <img
                                    src={leadPost.coverImage}
                                    alt={leadPost.title}
                                    className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-500 ease-out"
                                />
                                {leadPost.isFeatured && (
                                    <div className="absolute top-3 left-3 bg-[#B91C1C] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
                                        Top Story
                                    </div>
                                )}
                            </Link>

                            {/* 3. Excerpt Text Directly Below Image */}
                            <p className="text-[15px] sm:text-base text-stone-700 leading-relaxed font-serif sm:font-sans mb-3 line-clamp-3 sm:line-clamp-none">
                                {leadPost.excerpt}
                            </p>

                            {/* 4. Byline & Meta */}
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500 font-sans uppercase tracking-wider font-semibold">
                                <span className="text-[#8B0000] font-bold">By {leadPost.authorName || 'Kanelijo Editorial'}</span>
                                <span>•</span>
                                <span>{leadPost.readTime || '2 min read'}</span>
                                {leadPost.publishedAt && (
                                    <>
                                        <span>•</span>
                                        <span>{new Date(leadPost.publishedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                    </>
                                )}
                            </div>

                        </article>
                    )}

                    {/* SECONDARY STORIES (Mobile: Clean Newspaper Rows | Desktop: 3-Col Broadsheet Grid) */}
                    {secondaryPosts.length > 0 && (
                        <div>
                            {/* Mobile View: High-Density Newspaper Row Feed */}
                            <div className="block sm:hidden divide-y divide-stone-200">
                                {secondaryPosts.map(post => (
                                    <article key={post.slug} className="py-3.5 flex items-start justify-between gap-3 group">
                                        <div className="flex-1 space-y-1">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B0000]">
                                                {post.category}
                                            </span>
                                            <h3 className="font-serif font-bold text-[15px] text-[#111111] leading-snug line-clamp-2 group-hover:text-[#B91C1C] transition-colors">
                                                <Link href={`/blog/${post.slug}`}>
                                                    {post.title}
                                                </Link>
                                            </h3>
                                            <div className="flex items-center gap-2 text-[10px] text-stone-400 uppercase tracking-wider pt-0.5">
                                                <span className="font-semibold text-stone-700">{post.authorName || 'Editorial'}</span>
                                                <span>•</span>
                                                <span>{post.readTime}</span>
                                            </div>
                                        </div>
                                        <Link href={`/blog/${post.slug}`} className="shrink-0 w-24 h-18 bg-stone-100 overflow-hidden relative">
                                            <img
                                                src={post.coverImage}
                                                alt={post.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </Link>
                                    </article>
                                ))}
                            </div>

                            {/* Desktop / Tablet View: 3-Column Broadsheet Grid */}
                            <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                                {secondaryPosts.map(post => (
                                    <article
                                        key={post.slug}
                                        className="border-b border-stone-200 pb-5 flex flex-col justify-between group"
                                    >
                                        <div>
                                            {/* Category & Headline First */}
                                            <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#8B0000]">
                                                {post.category}
                                            </div>
                                            <h3 className="text-lg font-serif font-bold text-[#111111] leading-[1.3] group-hover:text-[#B91C1C] transition-colors mb-2.5">
                                                <Link href={`/blog/${post.slug}`}>
                                                    {post.title}
                                                </Link>
                                            </h3>

                                            {/* Image Below Headline */}
                                            <Link href={`/blog/${post.slug}`} className="block relative aspect-[16/10] overflow-hidden bg-stone-100 mb-2.5">
                                                <img
                                                    src={post.coverImage}
                                                    alt={post.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                                                />
                                            </Link>

                                            {/* Excerpt Below Image */}
                                            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed line-clamp-3 mb-3">
                                                {post.excerpt}
                                            </p>
                                        </div>

                                        {/* Byline at Bottom */}
                                        <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500 uppercase tracking-wider font-semibold">
                                            <span className="truncate max-w-[150px]">By {post.authorName}</span>
                                            <span>{post.readTime}</span>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </div>
                    )}

                </div>
            ) : (
                <div className="py-16 text-center border-y border-stone-200 space-y-3">
                    <h3 className="text-xl font-serif text-stone-800">No matching stories found</h3>
                    <p className="text-stone-500 text-xs">
                        Try resetting your search query or picking another section.
                    </p>
                    <button
                        onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                        className="px-4 py-1.5 bg-stone-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-[#8B0000] transition-colors"
                    >
                        Reset Sections
                    </button>
                </div>
            )}

            {/* Bottom Platform CTA - Clean Newspaper Editorial Box */}
            <div className="mt-12 border-2 border-stone-900 p-6 sm:p-8 bg-white text-stone-900 space-y-3 text-center sm:text-left">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="space-y-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B0000]">
                            Direct Landlord Contact • 0% Brokerage
                        </span>
                        <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#111111]">
                            Looking for a verified student room or PG in Sehore?
                        </h3>
                        <p className="text-stone-600 text-xs sm:text-sm max-w-xl">
                            Skip broker commissions and fake photos. Explore verified student rooms with direct owner phone numbers.
                        </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                        <Link
                            href="/rooms"
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#8B0000] hover:bg-[#6e0000] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                        >
                            <Home className="w-3.5 h-3.5" />
                            <span>Browse Rooms</span>
                        </Link>
                        <Link
                            href="/list-room"
                            className="inline-flex items-center gap-1.5 px-4 py-2 border border-stone-800 hover:bg-stone-100 text-stone-900 text-xs font-bold uppercase tracking-wider transition-colors"
                        >
                            <Building2 className="w-3.5 h-3.5" />
                            <span>List Free</span>
                        </Link>
                    </div>
                </div>
            </div>

        </div>
    )
}
