'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import { Search, Clock } from 'lucide-react'
import { BlogPost, isRecentPost } from '@/lib/blogs'
import BlogTimeAgo from '@/components/blog/BlogTimeAgo'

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
                {/* Category Pill Filters */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    {CATEGORIES.map(cat => {
                        const isSelected = selectedCategory === cat
                        return (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all uppercase tracking-wider ${
                                    isSelected
                                        ? 'bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white shadow-sm'
                                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                                }`}
                            >
                                {cat}
                            </button>
                        )
                    })}
                </div>

                {/* Search Input */}
                <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" aria-hidden="true" />
                    <input
                        type="text"
                        placeholder="Search stories, rental guides, checklists..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-16 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#FF9F0A] transition-colors shadow-[var(--shadow-bento)]"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                            Clear
                        </button>
                    )}
                </div>

                {/* Results count indicator */}
                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] font-medium px-1 tabular-nums">
                    <span>
                        Showing {filteredPosts.length} {filteredPosts.length === 1 ? 'article' : 'articles'}
                        {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        {selectedCategory === 'All' ? 'Latest Publications' : selectedCategory}
                    </span>
                </div>
            </div>

            {/* Articles Feed */}
            {filteredPosts.length > 0 ? (
                <div className="space-y-4">
                    
                    {/* Mobile View: High-Density Card Row Feed */}
                    <div className="block sm:hidden space-y-3">
                        {filteredPosts.map((post, index) => {
                            const isLatest = index === 0 || isRecentPost(post.publishedAt, 24)
                            return (
                                <article
                                    key={post.slug}
                                    className="bg-[var(--bg-surface)] rounded-xl p-3 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] hover:border-[rgba(255,159,10,0.34)] transition-all flex items-center justify-between gap-3 group relative"
                                >
                                    <div className="flex-1 space-y-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-semibold tracking-wider uppercase text-[var(--text-secondary)]">
                                                {post.category || 'Guides'}
                                            </span>
                                            {isLatest && (
                                                <span className="inline-flex items-center gap-1 text-[9px] font-semibold tracking-wider uppercase bg-[#FF9F0A]/10 text-[#FF9F0A] px-1.5 py-0.5 rounded-full">
                                                    <span className="w-1 h-1 rounded-full bg-[#FF9F0A] animate-ping" />
                                                    Latest
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)] leading-snug line-clamp-2 group-hover:text-[#FF9F0A] transition-colors">
                                            <Link href={`/blog/${post.slug}`}>
                                                {post.title}
                                            </Link>
                                        </h3>

                                        <div className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)] font-medium pt-0.5 tabular-nums">
                                            <span className="font-semibold text-[var(--text-primary)]">{post.authorName || 'Editorial'}</span>
                                            <span>•</span>
                                            <BlogTimeAgo 
                                                dateString={post.publishedAt}
                                                className={isLatest ? "text-[#FF9F0A] font-semibold" : "text-[var(--text-secondary)]"}
                                            />
                                        </div>
                                    </div>

                                    <Link href={`/blog/${post.slug}`} className="shrink-0 w-24 h-20 bg-[var(--bg-canvas)] rounded-lg overflow-hidden relative border border-[var(--border-subtle)]">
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

                    {/* Desktop View: Clean 3-Column Bento Grid */}
                    <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredPosts.map((post, index) => {
                            const isLatest = index === 0 || isRecentPost(post.publishedAt, 24)
                            return (
                                <article
                                    key={post.slug}
                                    className="bg-[var(--bg-surface)] rounded-[20px] p-5 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] hover:border-[rgba(255,159,10,0.34)] transition-all duration-300 flex flex-col justify-between group relative"
                                >
                                    <div>
                                        {/* 1. Category & Headline */}
                                        <div className="flex items-center justify-between gap-2 mb-2">
                                            <span className="text-[11px] font-semibold tracking-wider uppercase text-[var(--text-secondary)]">
                                                {post.category || 'Guides'}
                                            </span>
                                            {isLatest && (
                                                <span 
                                                    className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider uppercase bg-[#FF9F0A]/10 text-[#FF9F0A] border border-[#FF9F0A]/20 px-2 py-0.5 rounded-full"
                                                >
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF9F0A] animate-ping" />
                                                    <BlogTimeAgo dateString={post.publishedAt} prefix="Latest • " />
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)] leading-[1.3] group-hover:text-[#FF9F0A] transition-colors mb-3 line-clamp-2">
                                            <Link href={`/blog/${post.slug}`}>
                                                {post.title}
                                            </Link>
                                        </h3>

                                        {/* 2. Image Below Headline */}
                                        <Link href={`/blog/${post.slug}`} className="block relative aspect-[16/10] overflow-hidden bg-[var(--bg-canvas)] rounded-xl mb-3 border border-[var(--border-subtle)]">
                                            <img
                                                src={post.coverImage}
                                                alt={post.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                                            />
                                        </Link>

                                        {/* 3. Excerpt Below Image */}
                                        <p className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed line-clamp-2 mb-4">
                                            {post.excerpt}
                                        </p>
                                    </div>

                                    {/* 4. Byline at Bottom with Live Timestamp */}
                                    <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-secondary)] font-medium tabular-nums">
                                        <span className="truncate max-w-[120px] text-[var(--text-primary)] font-semibold">
                                            By {post.authorName || 'Kanelijo'}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <BlogTimeAgo 
                                                dateString={post.publishedAt}
                                                className={isLatest ? "text-[#FF9F0A] font-semibold" : "text-[var(--text-secondary)]"}
                                            />
                                            <span>•</span>
                                            <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                                                <Clock className="w-3 h-3" aria-hidden="true" />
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
                <div className="py-16 text-center bg-[var(--bg-surface)] rounded-[24px] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] space-y-3">
                    <h3 className="text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                        No matching stories found
                    </h3>
                    <p className="text-[var(--text-secondary)] text-xs">
                        Try resetting your search query or picking another section.
                    </p>
                    <button
                        onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                        className="px-5 py-2 bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] text-xs font-semibold rounded-full hover:opacity-90 transition-opacity"
                    >
                        Reset Sections
                    </button>
                </div>
            )}

            {/* Bottom Obsidian Platform CTA */}
            <div className="rounded-[24px] bg-[#0B0B0F] text-[#F5F5F7] border border-white/10 p-6 sm:p-8 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.72)] relative overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full opacity-35 blur-[80px]"
                    style={{
                        background:
                            'radial-gradient(circle, rgba(255,159,10,0.5) 0%, rgba(255,55,95,0.25) 60%, transparent 100%)',
                    }}
                />
                <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="space-y-1 text-center sm:text-left">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FFB340]">
                            Direct Owner Contacts
                        </span>
                        <h3 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-white">
                            Looking for verified student rooms &amp; PGs?
                        </h3>
                        <p className="text-[#A1A1A6] text-xs sm:text-sm max-w-xl leading-relaxed">
                            Zero brokerage, verified rooms, hostels, and quiet AC reading libraries directly from owners across India.
                        </p>
                    </div>
                    <Link
                        href="/rooms"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white text-xs font-semibold transition-all shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] whitespace-nowrap"
                    >
                        <span>Explore Rooms</span>
                    </Link>
                </div>
            </div>

        </div>
    )
}
