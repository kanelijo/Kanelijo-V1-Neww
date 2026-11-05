'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { ArrowRight, Calendar, Clock, Eye, Search, Sparkles, Home, Building2, Flame } from 'lucide-react'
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

    // Find featured post (or first post if none explicitly marked)
    const featuredPost = useMemo(() => {
        return initialPosts.find(p => p.isFeatured) || initialPosts[0]
    }, [initialPosts])

    // Remaining posts (excluding featured post if on 'All' category and no search)
    const gridPosts = useMemo(() => {
        if (selectedCategory === 'All' && !searchQuery && featuredPost) {
            return filteredPosts.filter(p => p.slug !== featuredPost.slug)
        }
        return filteredPosts
    }, [filteredPosts, selectedCategory, searchQuery, featuredPost])

    return (
        <div className="space-y-12">
            
            {/* Search & Category Filter Toolbar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pb-2">
                
                {/* Category Pills */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                    {categories.map(cat => {
                        const isActive = selectedCategory === cat
                        return (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                                    isActive
                                        ? 'bg-[#E83A30] text-white shadow-sm shadow-[#E83A30]/25'
                                        : 'bg-white text-stone-600 border border-stone-200/80 hover:bg-stone-50 hover:text-stone-900'
                                }`}
                            >
                                {cat}
                            </button>
                        )
                    })}
                </div>

                {/* Search Bar */}
                <div className="relative min-w-[260px] md:w-72">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search guides, tips, news..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200/80 rounded-full text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E83A30]/20 focus:border-[#E83A30] transition-all shadow-2xs"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-700"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>

            {/* Featured Post Spotlight (When on 'All' tab with no active search) */}
            {selectedCategory === 'All' && !searchQuery && featuredPost && (
                <div className="rounded-[36px] bg-white border border-stone-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 group">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
                        
                        {/* Cover Image */}
                        <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto overflow-hidden bg-stone-100 min-h-[280px] lg:min-h-[420px]">
                            <img
                                src={featuredPost.coverImage}
                                alt={featuredPost.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent lg:hidden" />
                            <div className="absolute top-5 left-5 flex items-center gap-2">
                                <span className="bg-[#E83A30] text-white text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-sm flex items-center gap-1.5">
                                    <Sparkles className="w-3.5 h-3.5" /> Featured Story
                                </span>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between space-y-6">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 text-xs text-stone-400 font-semibold">
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#FDECE7] text-[#D95338] text-[10px] font-black uppercase tracking-wider">
                                        {featuredPost.category}
                                    </span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-3.5 h-3.5" />
                                        {featuredPost.readTime}
                                    </span>
                                    {featuredPost.viewsCount > 0 && (
                                        <>
                                            <span>•</span>
                                            <span className="flex items-center gap-1 text-stone-500 font-bold">
                                                <Eye className="w-3.5 h-3.5 text-stone-400" />
                                                {featuredPost.viewsCount.toLocaleString()} reads
                                            </span>
                                        </>
                                    )}
                                </div>

                                <h2 className="text-2xl sm:text-3xl font-serif text-[#111111] font-normal leading-[1.2] group-hover:text-[#E83A30] transition-colors">
                                    <Link href={`/blog/${featuredPost.slug}`}>
                                        {featuredPost.title}
                                    </Link>
                                </h2>

                                <p className="text-stone-600 text-sm sm:text-base leading-relaxed line-clamp-3">
                                    {featuredPost.excerpt}
                                </p>
                            </div>

                            <div className="pt-6 border-t border-stone-100 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-[#FDECE7] text-[#D95338] flex items-center justify-center font-black text-sm">
                                        {featuredPost.authorName[0]}
                                    </div>
                                    <div>
                                        <p className="text-stone-900 font-bold text-xs">{featuredPost.authorName}</p>
                                        <p className="text-stone-400 text-[10px]">{featuredPost.authorRole}</p>
                                    </div>
                                </div>

                                <Link
                                    href={`/blog/${featuredPost.slug}`}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#E83A30] text-white text-xs font-bold transition-all shadow-xs group-hover:shadow-md"
                                >
                                    <span>Read Story</span>
                                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>
                        </div>

                    </div>
                </div>
            )}

            {/* Articles Grid */}
            {gridPosts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {gridPosts.map(post => (
                        <article
                            key={post.slug}
                            className="bg-white rounded-[32px] overflow-hidden border border-stone-200/80 shadow-2xs hover:shadow-md hover:border-stone-300 transition-all duration-300 flex flex-col group"
                        >
                            {/* Card Image */}
                            <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-stone-100">
                                <img
                                    src={post.coverImage}
                                    alt={post.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                                />
                                <div className="absolute top-4 left-4">
                                    <span className="bg-white/95 backdrop-blur-md text-stone-800 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-2xs border border-white/50">
                                        {post.category}
                                    </span>
                                </div>
                                {post.viewsCount > 500 && (
                                    <div className="absolute top-4 right-4 bg-orange-500/90 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                                        <Flame className="w-3 h-3 fill-white" /> Trending
                                    </div>
                                )}
                            </Link>

                            {/* Card Body */}
                            <div className="p-6 sm:p-7 flex flex-col flex-1 space-y-4">
                                
                                <div className="flex items-center gap-3 text-[11px] text-stone-400 font-semibold">
                                    <span className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        {new Date(post.publishedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {post.readTime}
                                    </span>
                                    {post.viewsCount > 0 && (
                                        <>
                                            <span>•</span>
                                            <span className="flex items-center gap-1 text-stone-500">
                                                <Eye className="w-3 h-3" />
                                                {post.viewsCount.toLocaleString()}
                                            </span>
                                        </>
                                    )}
                                </div>

                                <h3 className="text-xl font-serif text-[#111111] font-normal leading-[1.3] group-hover:text-[#E83A30] transition-colors">
                                    <Link href={`/blog/${post.slug}`}>
                                        {post.title}
                                    </Link>
                                </h3>

                                <p className="text-stone-500 text-xs sm:text-sm leading-relaxed line-clamp-2 flex-1">
                                    {post.excerpt}
                                </p>

                                <div className="pt-4 border-t border-stone-100 flex items-center justify-between mt-auto">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-full bg-[#FDECE7] text-[#D95338] flex items-center justify-center font-bold text-xs">
                                            {post.authorName[0]}
                                        </div>
                                        <div>
                                            <p className="text-stone-800 font-bold text-xs leading-none">{post.authorName}</p>
                                            <p className="text-stone-400 text-[10px] mt-0.5">{post.authorRole}</p>
                                        </div>
                                    </div>

                                    <Link
                                        href={`/blog/${post.slug}`}
                                        className="inline-flex items-center gap-1 text-xs font-bold text-[#E83A30] hover:text-[#d03326] group-hover:translate-x-1 transition-transform"
                                    >
                                        <span>Read</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>

                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="p-16 text-center bg-white rounded-[32px] border border-stone-200/80 shadow-xs max-w-md mx-auto space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-500 flex items-center justify-center mx-auto">
                        <Search className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-serif text-stone-800">No matching articles found</h3>
                    <p className="text-stone-500 text-xs leading-relaxed">
                        Try clearing your search query or picking another category filter.
                    </p>
                    <button
                        onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                        className="px-4 py-2 bg-[#111111] text-white text-xs font-bold rounded-full hover:bg-stone-800 transition-all"
                    >
                        Reset filters
                    </button>
                </div>
            )}

            {/* Bottom Platform CTA */}
            <div className="rounded-[36px] bg-gradient-to-br from-[#1c1917] via-[#292524] to-[#1c1917] text-white p-8 sm:p-12 relative overflow-hidden shadow-md">
                <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-12 translate-y-12">
                    <Home className="w-80 h-80 text-white" />
                </div>
                <div className="relative z-10 max-w-2xl space-y-4">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#E83A30]/20 text-[#F0994E] border border-[#E83A30]/30 text-[11px] font-black uppercase tracking-wider">
                        Zero Brokerage Promise
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-serif font-normal text-white leading-tight">
                        Looking for a verified student room or PG in Sehore?
                    </h3>
                    <p className="text-stone-300 text-xs sm:text-sm leading-relaxed max-w-xl">
                        Skip high broker commissions, hidden maintenance fees, and fake photos. Explore verified rooms with direct owner contact numbers.
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                        <Link
                            href="/rooms"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E83A30] hover:bg-[#d03326] text-white text-xs font-bold transition-all shadow-sm"
                        >
                            <Home className="w-4 h-4" />
                            <span>Browse Rooms</span>
                        </Link>
                        <Link
                            href="/list-room"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold transition-all backdrop-blur-xs"
                        >
                            <Building2 className="w-4 h-4" />
                            <span>List Your Room Free</span>
                        </Link>
                    </div>
                </div>
            </div>

        </div>
    )
}
