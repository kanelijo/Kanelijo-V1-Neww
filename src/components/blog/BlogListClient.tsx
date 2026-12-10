'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import { Search, Clock } from 'lucide-react'
import { BlogPost } from '@/lib/blogs'
import BlogTimeAgo from '@/components/blog/BlogTimeAgo'

interface Props {
    posts?: BlogPost[]
    initialPosts?: BlogPost[]
}

export default function BlogListClient({ posts, initialPosts }: Props) {
    const rawPosts = useMemo(() => posts || initialPosts || [], [posts, initialPosts])
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All')

    const categories = useMemo(
        () => ['All', ...Array.from(new Set(rawPosts.map((p) => p.category).filter(Boolean)))],
        [rawPosts]
    )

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
                    {categories.map(cat => {
                        const isSelected = selectedCategory === cat
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                                    isSelected
                                        ? 'bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413]'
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
                        className="w-full pl-10 pr-16 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#B24B2B] transition-colors"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                            Clear
                        </button>
                    )}
                </div>

                {/* Results count */}
                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] px-1 tabular-nums">
                    <span>
                        {filteredPosts.length} {filteredPosts.length === 1 ? 'article' : 'articles'}
                        {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
                    </span>
                </div>
            </div>

            {/* Articles Feed */}
            {filteredPosts.length > 0 ? (
                <div className="space-y-4">

                    {/* Mobile View: Compact Row Cards */}
                    <div className="block sm:hidden space-y-3">
                        {filteredPosts.map((post) => (
                            <article
                                key={post.slug}
                                className="bg-[var(--bg-surface)] rounded-2xl p-3.5 border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors flex items-center justify-between gap-3 group"
                            >
                                <div className="flex-1 space-y-1 min-w-0">
                                    <span className="text-[11px] font-semibold text-[#B24B2B] dark:text-[#E07A5B]">
                                        {post.category || 'Guides'}
                                    </span>

                                    <h3 className="text-[15px] font-semibold text-[var(--text-primary)] leading-snug line-clamp-2 group-hover:text-[#B24B2B] dark:group-hover:text-[#E07A5B] transition-colors">
                                        <Link href={`/blog/${post.slug}`}>
                                            {post.title}
                                        </Link>
                                    </h3>

                                    <div className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)] pt-0.5 tabular-nums">
                                        <span className="font-medium text-[var(--text-primary)]">{post.authorName || 'Editorial'}</span>
                                        <span>•</span>
                                        <BlogTimeAgo dateString={post.publishedAt} />
                                    </div>
                                </div>

                                <Link href={`/blog/${post.slug}`} className="shrink-0 w-24 h-20 bg-[var(--bg-canvas)] rounded-xl overflow-hidden border border-[var(--border-subtle)]">
                                    <img
                                        src={post.coverImage}
                                        alt={post.title}
                                        className="w-full h-full object-cover"
                                    />
                                </Link>
                            </article>
                        ))}
                    </div>

                    {/* Desktop View: Clean 3-Column Grid */}
                    <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {filteredPosts.map((post) => (
                            <article
                                key={post.slug}
                                className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors flex flex-col justify-between group"
                            >
                                <div>
                                    <span className="inline-block text-[11px] font-semibold text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                                        {post.category || 'Guides'}
                                    </span>

                                    <h3 className="text-base sm:text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)] leading-snug group-hover:text-[#B24B2B] dark:group-hover:text-[#E07A5B] transition-colors mb-3 line-clamp-2">
                                        <Link href={`/blog/${post.slug}`}>
                                            {post.title}
                                        </Link>
                                    </h3>

                                    <Link href={`/blog/${post.slug}`} className="block relative aspect-[16/10] overflow-hidden bg-[var(--bg-canvas)] rounded-xl mb-3 border border-[var(--border-subtle)]">
                                        <img
                                            src={post.coverImage}
                                            alt={post.title}
                                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                                        />
                                    </Link>

                                    <p className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed line-clamp-2 mb-4">
                                        {post.excerpt}
                                    </p>
                                </div>

                                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-secondary)] tabular-nums">
                                    <span className="truncate max-w-[130px] text-[var(--text-primary)] font-medium">
                                        {post.authorName || 'Kanelijo'}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <BlogTimeAgo dateString={post.publishedAt} />
                                        <span>•</span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" aria-hidden="true" />
                                            {post.readTime || '2 min read'}
                                        </span>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>

                </div>
            ) : (
                <div className="py-14 text-center bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] space-y-3">
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                        No matching articles
                    </h3>
                    <p className="text-[var(--text-secondary)] text-xs sm:text-sm">
                        Try clearing your search or selecting another category.
                    </p>
                    <button
                        type="button"
                        onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                        className="px-5 py-2 bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] text-xs font-semibold rounded-full hover:opacity-90 transition-opacity"
                    >
                        Reset filters
                    </button>
                </div>
            )}

            {/* Calm Peach Bottom CTA */}
            <div className="rounded-2xl bg-[#FAF0E9] dark:bg-[#231B16] border border-[var(--border-subtle)] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5">
                <div className="space-y-1 text-center sm:text-left">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B]">
                        Direct Owner Contact
                    </span>
                    <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                        Looking for verified rooms or study libraries?
                    </h3>
                    <p className="text-[var(--text-secondary)] text-xs sm:text-sm max-w-xl leading-relaxed">
                        Browse zero-brokerage rooms, PGs, and student libraries directly from owners across India.
                    </p>
                </div>
                <Link
                    href="/rooms"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                    <span>Explore Rooms</span>
                </Link>
            </div>

        </div>
    )
}
