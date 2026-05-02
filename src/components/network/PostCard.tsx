'use client'

import { useState, useRef } from 'react'
import { Heart, MessageCircle, Share2, Trash2, MoreHorizontal, Bookmark } from 'lucide-react'
import { toggleLike, deletePost } from '@/app/network/feed/actions'
import CommentSection from './CommentSection'
import Link from 'next/link'

interface PostCardProps {
    post: any
    currentUserId?: string
    onAvatarClick?: (profile: any) => void
    onShare?: (postId: string, updateShareCount: any) => void
    onDelete?: (postId: string) => void
}

export default function PostCard({ post, currentUserId, onAvatarClick, onShare, onDelete }: PostCardProps) {
    const [isLiked, setIsLiked] = useState(post.isLiked || false)
    const [likesCount, setLikesCount] = useState(post.likes_count || 0)
    const [showComments, setShowComments] = useState(false)
    const [commentsCount, setCommentsCount] = useState(post.comments_count || 0)
    const [sharesCount, setSharesCount] = useState(post.shares_count || 0)
    const [showMenu, setShowMenu] = useState(false)
    const [isDeleted, setIsDeleted] = useState(false)
    const [isSaved, setIsSaved] = useState(false)
    const [showHeartAnimation, setShowHeartAnimation] = useState(false)
    const lastTapRef = useRef(0)

    const author = post.author?.[0] || post.author || {}
    const timeAgo = getTimeAgo(post.created_at)

    // Optimistic like — instant UI, fire-and-forget server call
    const handleLike = () => {
        if (!currentUserId) {
            window.location.href = '/network/join'
            return
        }
        const newLiked = !isLiked
        setIsLiked(newLiked)
        setLikesCount((prev: number) => newLiked ? prev + 1 : prev - 1)
        toggleLike(post.id).catch(() => {
            setIsLiked(!newLiked)
            setLikesCount((prev: number) => newLiked ? prev - 1 : prev + 1)
        })
    }

    // Double-tap to like with heart animation
    const handleDoubleTap = () => {
        const now = Date.now()
        if (now - lastTapRef.current < 300) {
            if (!currentUserId) { window.location.href = '/network/join'; return }
            if (!isLiked) handleLike()
            setShowHeartAnimation(true)
            setTimeout(() => setShowHeartAnimation(false), 800)
        }
        lastTapRef.current = now
    }

    // Optimistic delete
    const handleDelete = () => {
        setShowMenu(false)
        setIsDeleted(true)
        onDelete?.(post.id)
        deletePost(post.id).catch(() => setIsDeleted(false))
    }

    if (isDeleted) return null

    return (
        <div className="bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-[#262626] rounded-none sm:rounded-2xl overflow-hidden">
            {/* Header — Instagram style */}
            <div className="flex items-center justify-between px-4 py-3">
                <Link href={`/network/profile/${post.user_id}`} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#E8623A] to-[#F0994E] p-[2px]">
                        <div className="w-full h-full rounded-full bg-white dark:bg-[#1A1A1A] p-[1px]">
                            <div className="w-full h-full rounded-full bg-gray-100 dark:bg-[#262626] overflow-hidden">
                                {author.avatar_url ? <img src={author.avatar_url} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center text-xs font-black text-gray-400">{author.full_name?.charAt(0)}</div>}
                            </div>
                        </div>
                    </div>
                    <div>
                        <p className="text-[13px] font-bold text-gray-900 dark:text-white leading-tight">{author.full_name}</p>
                        {author.role_category && <p className="text-[11px] text-gray-400 leading-tight">{author.role_category?.split(' — ')[0]}</p>}
                    </div>
                </Link>
                {currentUserId === post.user_id && (
                    <div className="relative">
                        <button onClick={() => setShowMenu(!showMenu)} className="p-1.5 text-gray-400 hover:text-gray-600">
                            <MoreHorizontal className="w-5 h-5" />
                        </button>
                        {showMenu && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                                <div className="absolute top-full right-0 z-50 mt-1 bg-white dark:bg-[#262626] border border-gray-200 dark:border-[#363636] rounded-xl shadow-xl overflow-hidden">
                                    <button onClick={handleDelete} className="px-4 py-2.5 text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 whitespace-nowrap">
                                        <Trash2 className="w-4 h-4" /> Delete
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Images — with double-tap like */}
            {post.images?.length > 0 && (
                <div className="relative" onClick={handleDoubleTap}>
                    <div className={`${post.images.length === 1 ? '' : 'grid grid-cols-2 gap-0.5'}`}>
                        {post.images.slice(0, 4).map((img: string, i: number) => (
                            <div key={i} className={`relative bg-gray-100 dark:bg-[#262626] ${post.images.length === 1 ? 'aspect-square' : post.images.length === 3 && i === 0 ? 'row-span-2 aspect-square' : 'aspect-square'}`}>
                                <img src={img} className="w-full h-full object-cover" alt="" loading="lazy" />
                            </div>
                        ))}
                    </div>
                    {/* Double-tap heart animation */}
                    {showHeartAnimation && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                            <Heart className="w-24 h-24 text-white drop-shadow-lg animate-ping" fill="white" strokeWidth={0} />
                        </div>
                    )}
                </div>
            )}

            {/* Action Row — Instagram layout */}
            <div className="flex items-center justify-between px-3 py-2">
                <div className="flex items-center gap-3">
                    <button onClick={handleLike} className="p-1.5 transition-transform active:scale-125">
                        <Heart className={`w-6 h-6 transition-colors ${isLiked ? 'fill-[#E8623A] text-[#E8623A]' : 'text-gray-900 dark:text-white'}`} />
                    </button>
                    <button onClick={() => {
                        if (!currentUserId) { window.location.href = '/network/join'; return }
                        setShowComments(!showComments)
                    }} className="p-1.5">
                        <MessageCircle className="w-6 h-6 text-gray-900 dark:text-white" />
                    </button>
                    <button onClick={() => {
                        if (!currentUserId) { window.location.href = '/network/join'; return }
                        onShare?.(post.id, setSharesCount)
                    }} className="p-1.5">
                        <Share2 className="w-6 h-6 text-gray-900 dark:text-white" />
                    </button>
                </div>
                <button onClick={() => setIsSaved(!isSaved)} className="p-1.5">
                    <Bookmark className={`w-6 h-6 transition-colors ${isSaved ? 'text-gray-900 dark:text-white fill-current' : 'text-gray-900 dark:text-white'}`} />
                </button>
            </div>

            {/* Likes count */}
            {likesCount > 0 && (
                <p className="px-4 text-sm font-bold text-gray-900 dark:text-white">{likesCount.toLocaleString()} {likesCount === 1 ? 'like' : 'likes'}</p>
            )}

            {/* Caption — Instagram style: username + text inline */}
            {post.content && (
                <p className="px-4 pt-1 pb-1 text-sm text-gray-800 dark:text-gray-200">
                    <span className="font-bold text-gray-900 dark:text-white mr-1">{author.username || author.full_name}</span>
                    <span className="font-medium">{post.content}</span>
                </p>
            )}

            {/* Link */}
            {post.link_url && (
                <a href={post.link_url} target="_blank" rel="noopener" className="mx-4 mb-2 mt-1 block border border-gray-200 dark:border-[#363636] rounded-xl p-3 hover:bg-gray-50 dark:hover:bg-[#262626] transition-colors">
                    <p className="text-xs text-gray-400 truncate">{post.link_url}</p>
                    {post.link_title && <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{post.link_title}</p>}
                </a>
            )}

            {/* View comments */}
            {commentsCount > 0 && !showComments && (
                <button onClick={() => setShowComments(true)} className="px-4 py-1 text-sm text-gray-400 font-medium">
                    View all {commentsCount} comments
                </button>
            )}

            {/* Timestamp */}
            <p className="px-4 pb-3 pt-1 text-[10px] text-gray-400 uppercase tracking-wide">{timeAgo}</p>

            {/* Comments */}
            {showComments && (
                <CommentSection postId={post.id} currentUserId={currentUserId} onCountChange={setCommentsCount} />
            )}
        </div>
    )
}

function getTimeAgo(date: string): string {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
    if (seconds < 60) return 'now'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes} minutes ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours} hours ago`
    const days = Math.floor(hours / 24)
    if (days < 7) return `${days} days ago`
    return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })
}
