'use client'

import { useState } from 'react'
import { Heart, MessageCircle, Share2, Trash2, MoreHorizontal } from 'lucide-react'
import { toggleLike, deletePost } from '@/app/network/feed/actions'
import CommentSection from './CommentSection'
import Link from 'next/link'

interface PostCardProps {
    post: any
    currentUserId?: string
    onAvatarClick?: (profile: any) => void
    onShare?: (postId: string, updateShareCount: any) => void
}

export default function PostCard({ post, currentUserId, onAvatarClick, onShare }: PostCardProps) {
    const [isLiked, setIsLiked] = useState(post.isLiked || false)
    const [likesCount, setLikesCount] = useState(post.likes_count || 0)
    const [showComments, setShowComments] = useState(false)
    const [commentsCount, setCommentsCount] = useState(post.comments_count || 0)
    const [sharesCount, setSharesCount] = useState(post.shares_count || 0)
    const [showMenu, setShowMenu] = useState(false)
    const [isDeleted, setIsDeleted] = useState(false)

    const author = post.author?.[0] || post.author || {}
    const timeAgo = getTimeAgo(post.created_at)

    const handleLike = async () => {
        if (!currentUserId) return
        setIsLiked(!isLiked)
        setLikesCount((prev: number) => isLiked ? prev - 1 : prev + 1)
        await toggleLike(post.id)
    }

    const handleDelete = async () => {
        setShowMenu(false)
        const result = await deletePost(post.id)
        if (result.success) setIsDeleted(true)
    }

    if (isDeleted) return null

    return (
        <div className="bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-[#363636] rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 pb-2">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => onAvatarClick?.(author)}>
                    <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-[#262626] overflow-hidden">
                        {author.avatar_url ? <img src={author.avatar_url} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center text-sm font-black text-gray-300">{author.full_name?.charAt(0)}</div>}
                    </div>
                    <div>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">{author.full_name}</p>
                        <p className="text-xs text-gray-400">{author.username ? `@${author.username}` : ''} · {timeAgo}</p>
                    </div>
                </div>
                {currentUserId === post.user_id && (
                    <div className="relative">
                        <button onClick={() => setShowMenu(!showMenu)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50"><MoreHorizontal className="w-5 h-5" /></button>
                        {showMenu && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                                <div className="absolute top-full right-0 z-50 mt-1 bg-white dark:bg-[#262626] border border-gray-200 dark:border-[#363636] rounded-xl shadow-xl overflow-hidden">
                                    <button onClick={handleDelete} className="px-4 py-2.5 text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 whitespace-nowrap"><Trash2 className="w-4 h-4" /> Delete Post</button>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Content */}
            {post.content && <p className="px-4 pb-3 text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap font-medium">{post.content}</p>}

            {/* Images */}
            {post.images?.length > 0 && (
                <div className={`grid gap-0.5 ${post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    {post.images.slice(0, 4).map((img: string, i: number) => (
                        <div key={i} className={`relative bg-gray-100 dark:bg-[#262626] ${post.images.length === 1 ? 'aspect-[4/3]' : post.images.length === 3 && i === 0 ? 'row-span-2 aspect-square' : 'aspect-square'}`}>
                            <img src={img} className="w-full h-full object-cover" alt="" loading="lazy" />
                        </div>
                    ))}
                </div>
            )}

            {/* Link */}
            {post.link_url && (
                <a href={post.link_url} target="_blank" rel="noopener" className="mx-4 mb-3 mt-2 block border border-gray-200 dark:border-[#363636] rounded-xl p-3 hover:bg-gray-50 dark:hover:bg-[#262626] transition-colors">
                    <p className="text-xs text-gray-400 truncate">{post.link_url}</p>
                    {post.link_title && <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{post.link_title}</p>}
                </a>
            )}

            {/* Actions */}
            <div className="flex items-center px-4 py-3 border-t border-gray-50 dark:border-[#262626] gap-1">
                <button onClick={handleLike} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${isLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'}`}>
                    <Heart className="w-5 h-5" fill={isLiked ? 'currentColor' : 'none'} /> {likesCount > 0 && likesCount}
                </button>
                <button onClick={() => setShowComments(!showComments)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all">
                    <MessageCircle className="w-5 h-5" /> {commentsCount > 0 && commentsCount}
                </button>
                <button onClick={() => onShare?.(post.id, setSharesCount)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold text-gray-400 hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 transition-all">
                    <Share2 className="w-5 h-5" /> {sharesCount > 0 && sharesCount}
                </button>
            </div>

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
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h`
    const days = Math.floor(hours / 24)
    if (days < 7) return `${days}d`
    return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}
