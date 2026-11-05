'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import { Search, Clock, Sparkles } from 'lucide-react'
import { BlogPost, formatTimeAgo, formatFullDateTime, isRecentPost } from '@/lib/blogs'

interface Props {
    posts?: BlogPost[]
    initialPosts?: BlogPost[]
}

const CATEGORIES = [
    'All',
    'Guides',
    'Legal & Rights',
    'Student Life',
    'Budget & Finance',
    'Landlord Guides'
]

export default function BlogListClient({ posts, initialPosts }: Props) {
    const rawPosts = useMemo(() => posts || initialPosts || [], [posts, initialPosts])
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All')

    // Filter posts by search query and category
    const filteredPosts = useMemo(() => {
        return rawPosts.filter(post => {
            const matchesCategory = selectedCategory === 'All' || 
                post.category?.toLowerCase() === selectedCategory.toLowerCase()

            const query = searchQuery.trim().toLowerCase()
            const matchesSearch = !query || 
                post.title.toLowerCase().includes(query) ||
                post.excerpt.toLowerCase().includes(query) ||
                (post.tags && post.tags.some(tag => tag.toLowerCase().includes(query)))

            return matchesCategory && matchesSearch
        })
    }, [rawPosts, searchQuery, selectedCategory])

    return (
        <div className="space-y-6 sm:space-y-8">
            
            {/* Filter and Search Bar */}
            <div className="space-y-3.5">
                {/* Category Pill Filters with Reduced Curveness */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    {CATEGORIES.map(cat => {
                        const isSelected = selectedCategory === cat
                        return (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all uppercase tracking-wider ${
                                    isSelected
                                        ? 'bg-[#E05A38] text-white shadow-2xs'
                                        : 'bg-white text-stone-600 hover:text-stone-900 border border-stone-200/80 hover:border-stone-300'
                                }`}
                            >
                                {cat}
                            </button>
                        )
                    })}
                </div>

                {/* Minimal Search Input */}
                <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <input
                        type="text"
                        placeholder="Search stories, rental guides, checklists..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200/80 rounded-xl text-xs sm:text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E05A38]/20 focus:border-[#E05A38] transition-all shadow-2xs"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400 hover:text-stone-700"
                        >
                            Clear
                        </button>
                    )}
                </div>

                {/* Results count indicator */}
                <div className="flex items-center justify-between text-xs text-stone-500 font-medium px-1">
                    <span>
                        Showing {filteredPosts.length} {filteredPosts.length === 1 ? 'article' : 'articles'}
                        {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-wider text-stone-400">
                        {selectedCategory === 'All' ? 'Latest Publications' : selectedCategory}
                    </span>
                </div>
            </div>

            {/* Articles Feed */}
            {filteredPosts.length > 0 ? (
                <div className="space-y-4">
                    
                    {/* Mobile View: High-Density Card Row Feed (The Hindu Mobile Layout) */}
                    <div className="block sm:hidden space-y-3">
                        {filteredPosts.map((post, index) => {
                            const isLatest = index === 0 || isRecentPost(post.publishedAt, 24)
                            return (
                                <article
                                    key={post.slug}
                                    className="bg-white rounded-xl p-3 border border-stone-200/80 shadow-2xs hover:shadow-xs transition-all flex items-center justify-between gap-3 group relative"
                                >
                                    <div className="flex-1 space-y-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[9px] font-black tracking-wider uppercase text-stone-400">
                                                {post.category || 'Guides'}
                                            </span>
                                            {isLatest && (
                                                <span className="inline-flex items-center gap-1 text-[8px] font-black tracking-wider uppercase bg-[#FDECE7] text-[#D95338] px-1.5 py-0.5 rounded-full">
                                                    <span className="w-1 h-1 rounded-full bg-[#E05A38] animate-ping" />
                                                    Latest
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="font-serif text-[15px] text-[#111111] font-normal leading-snug line-clamp-2 group-hover:text-[#E05A38] transition-colors">
                                            <Link href={`/blog/${post.slug}`}>
                                                {post.title}
                                            </Link>
                                        </h3>

                                        <div className="flex items-center gap-2 text-[10px] text-stone-400 font-medium pt-0.5">
                                            <span className="font-semibold text-stone-700">{post.authorName || 'Editorial'}</span>
                                            <span>•</span>
                                            <span 
                                                className={isLatest ? "text-[#E05A38] font-bold" : "text-stone-500"}
                                                title={`Published on ${formatFullDateTime(post.publishedAt)}`}
                                            >
                                                {formatTimeAgo(post.publishedAt)}
                                            </span>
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
                            )
                        })}
                    </div>

                    {/* Desktop View: Clean 3-Column Broadsheet Grid */}
                    <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredPosts.map((post, index) => {
                            const isLatest = index === 0 || isRecentPost(post.publishedAt, 24)
                            return (
                                <article
                                    key={post.slug}
                                    className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group relative"
                                >
                                    <div>
                                        {/* 1. Category & Headline on Top */}
                                        <div className="flex items-center justify-between gap-2 mb-1.5">
                                            <span className="text-[10px] font-black tracking-widest uppercase text-stone-400">
                                                {post.category || 'Guides'}
                                            </span>
                                            {isLatest && (
                                                <span 
                                                    className="inline-flex items-center gap-1 text-[9px] font-black tracking-wider uppercase bg-[#FDECE7] text-[#D95338] px-2 py-0.5 rounded-full"
                                                    title={`Published on ${formatFullDateTime(post.publishedAt)}`}
                                                >
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#E05A38] animate-ping" />
                                                    Latest • {formatTimeAgo(post.publishedAt)}
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="text-lg font-serif text-[#111111] font-normal leading-[1.3] group-hover:text-[#E05A38] transition-colors mb-3 line-clamp-2">
                                            <Link href={`/blog/${post.slug}`}>
                                                {post.title}
                                            </Link>
                                        </h3>

                                        {/* 2. Image Below Headline */}
                                        <Link href={`/blog/${post.slug}`} className="block relative aspect-[16/10] overflow-hidden bg-stone-100 rounded-xl mb-3 shadow-2xs">
                                            <img
                                                src={post.coverImage}
                                                alt={post.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                                            />
                                        </Link>

                                        {/* 3. Excerpt Below Image */}
                                        <p className="text-stone-500 text-xs sm:text-sm leading-relaxed line-clamp-2 mb-4">
                                            {post.excerpt}
                                        </p>
                                    </div>

                                    {/* 4. Byline at Bottom with Live Timestamp */}
                                    <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500 font-medium">
                                        <span className="truncate max-w-[120px] text-stone-700">By {post.authorName || 'Kanelijo'}</span>
                                        <div className="flex items-center gap-2">
                                            <span 
                                                className={isLatest ? "text-[#E05A38] font-bold" : "text-stone-400"}
                                                title={`Published: ${formatFullDateTime(post.publishedAt)}`}
                                            >
                                                {formatTimeAgo(post.publishedAt)}
                                            </span>
                                            <span>•</span>
                                            <span className="flex items-center gap-1 text-stone-400">
                                                <Clock className="w-3 h-3" />
                                                {post.readTime || '2 min read'}
                                            </span>
                                        </div>
                                    </div>
                                </article>
                            )
                        })}
                    </div>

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
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#D95338]">Direct Owner Contacts</span>
                        <h3 className="text-xl sm:text-2xl font-serif text-[#111111] font-normal">Looking for verified student rooms in Sehore?</h3>
                        <p className="text-stone-600 text-xs sm:text-sm max-w-xl leading-relaxed">
                            Zero brokerage, 100% physically inspected rooms, hostels, and quiet AC reading libraries across Sehore.
                        </p>
                    </div>
                    <Link
                        href="/rooms"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#111111] hover:bg-[#E05A38] text-white text-xs font-bold transition-all shadow-sm whitespace-nowrap"
                    >
                        <span>Explore Rooms</span>
                    </Link>
                </div>
            </div>

        </div>
    )
}
