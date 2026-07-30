import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { BLOG_POSTS } from './posts'
import { ArrowRight, Calendar, User, Clock, BookOpen } from 'lucide-react'
import Footer from '@/components/layout/Footer'
import Navbar from '@/components/layout/Navbar'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Kanelijo Blog — Student Living guides, PG tips, and Platform Updates',
    description: 'Read the latest updates, platform guides, student housing tips, and earning secrets on the official Kanelijo Blog.',
    alternates: { canonical: 'https://kanelijo.com/blog' },
}

export default function BlogIndexPage() {
    return (
        <div className="flex flex-col min-h-screen bg-[#FAFAFA]">
            <Navbar />
            <main className="flex-grow pt-24 pb-16">
                
                {/* Hero section */}
                <div className="relative overflow-hidden bg-gradient-to-r from-gray-900 via-gray-800 to-black text-white py-16 md:py-24 mb-12">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <BookOpen className="w-96 h-96 -mt-20 -mr-20" />
                    </div>
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-4">
                        <span className="px-3 py-1 bg-[#E83A30]/20 text-[#E83A30] border border-[#E83A30]/30 rounded-full text-xs font-black uppercase tracking-wider">
                            Kanelijo Publication
                        </span>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-none">
                            The Kanelijo Hub
                        </h1>
                        <p className="text-gray-400 text-base sm:text-lg max-w-xl mx-auto font-normal">
                            Explore guides on zero-brokerage housing, tips on finding the perfect PG, and earning through the Kanelijo Referral Program.
                        </p>
                    </div>
                </div>

                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    {/* Blog grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {BLOG_POSTS.map(post => (
                            <article 
                                key={post.slug}
                                className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:border-gray-200 transition-all duration-300 flex flex-col group"
                            >
                                <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-gray-100">
                                    <img 
                                        src={post.coverImage} 
                                        alt={post.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <span className="absolute top-4 left-4 bg-white/95 backdrop-blur-md text-gray-800 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wide shadow-sm">
                                        {post.category}
                                    </span>
                                </Link>

                                <div className="p-6 flex flex-col flex-1 space-y-4">
                                    <div className="flex items-center gap-3 text-xs text-gray-400 font-semibold">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-3.5 h-3.5" />
                                            {new Date(post.publishDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </span>
                                        <span>•</span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3.5 h-3.5" />
                                            {post.readTime}
                                        </span>
                                    </div>

                                    <h2 className="text-xl font-black text-gray-900 group-hover:text-[#E83A30] transition-colors leading-tight">
                                        <Link href={`/blog/${post.slug}`}>
                                            {post.title}
                                        </Link>
                                    </h2>

                                    <p className="text-gray-500 text-sm leading-relaxed flex-1">
                                        {post.excerpt}
                                    </p>

                                    <div className="pt-4 border-t border-gray-50 flex items-center justify-between mt-auto">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-[#E83A30]/10 flex items-center justify-center text-[#E83A30] font-black text-xs">
                                                {post.author[0]}
                                            </div>
                                            <div>
                                                <p className="text-gray-800 font-bold text-xs leading-none">{post.author}</p>
                                                <p className="text-gray-400 text-[10px] mt-0.5">{post.authorRole}</p>
                                            </div>
                                        </div>

                                        <Link 
                                            href={`/blog/${post.slug}`}
                                            className="text-xs font-bold text-[#E83A30] hover:text-[#d03326] flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                                        >
                                            Read <ArrowRight className="w-3 h-3" />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>

            </main>
            <Footer />
        </div>
    )
}
