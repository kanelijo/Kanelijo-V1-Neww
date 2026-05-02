'use client'

import { useState, useEffect, useRef } from 'react'
import { addComment, addReply, deleteComment } from '@/app/network/feed/actions'
import { createClient } from '@/utils/supabase/client'
import { Trash2, CornerDownRight } from 'lucide-react'
import Link from 'next/link'

interface CommentSectionProps {
    postId: string
    currentUserId?: string
    onCountChange?: (count: number) => void
}

export default function CommentSection({ postId, currentUserId, onCountChange }: CommentSectionProps) {
    const [comments, setComments] = useState<any[]>([])
    const [newComment, setNewComment] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [replyingTo, setReplyingTo] = useState<{ id: string; name: string } | null>(null)
    const [replyText, setReplyText] = useState('')
    const supabase = createClient()
    const inputRef = useRef<HTMLInputElement>(null)
    const replyRef = useRef<HTMLInputElement>(null)

    const fetchComments = async () => {
        try {
            // Try API route first (service role, bypasses RLS)
            const controller = new AbortController()
            const timeout = setTimeout(() => controller.abort(), 5000)
            const res = await fetch(`/api/network/comments/${postId}`, { signal: controller.signal })
            clearTimeout(timeout)

            if (res.ok) {
                const { comments: data } = await res.json()
                setComments(data || [])
                setIsLoading(false)
                return
            }
        } catch {
            // API route failed — use direct fallback below
        }

        // Direct Supabase fallback: fetch plain then join profiles manually
        try {
            const { data: raw } = await supabase
                .from('zenza_post_comments')
                .select('id, content, post_id, user_id, parent_comment_id, created_at')
                .eq('post_id', postId)
                .order('created_at', { ascending: true })
                .limit(100)

            if (raw && raw.length > 0) {
                const userIds = [...new Set(raw.map((c: any) => c.user_id))]
                const { data: profiles } = await supabase
                    .from('network_profiles')
                    .select('user_id, full_name, avatar_url, username')
                    .in('user_id', userIds)

                const profileMap: Record<string, any> = {}
                for (const p of profiles || []) profileMap[p.user_id] = p

                setComments(raw.map((c: any) => ({
                    ...c,
                    author: profileMap[c.user_id] || { full_name: 'User', avatar_url: null, username: '' }
                })))
            } else {
                setComments([])
            }
        } catch {
            setComments([])
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchComments()
    }, [postId])

    // Focus reply input when replyingTo changes
    useEffect(() => {
        if (replyingTo) {
            setTimeout(() => replyRef.current?.focus(), 50)
        }
    }, [replyingTo])

    const getProfile = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        const { data: profile } = await supabase.from('network_profiles').select('full_name, avatar_url, username').eq('user_id', currentUserId!).single()
        return { user, profile }
    }

    // Post top-level comment
    const handleSend = async () => {
        if (!newComment.trim() || !currentUserId) return
        const commentText = newComment.trim()
        setNewComment('')

        const { user, profile } = await getProfile()
        const optimistic = {
            id: `temp-${Date.now()}`,
            content: commentText,
            post_id: postId,
            user_id: currentUserId,
            parent_comment_id: null,
            created_at: new Date().toISOString(),
            author: profile || { full_name: user?.user_metadata?.full_name || 'You', avatar_url: null, username: '' }
        }

        setComments(prev => [...prev, optimistic])
        onCountChange?.((comments.length || 0) + 1)

        addComment(postId, commentText).catch(() => {
            setComments(prev => prev.filter(c => c.id !== optimistic.id))
            onCountChange?.(comments.length || 0)
        })
    }

    // Post reply to a comment
    const handleSendReply = async () => {
        if (!replyText.trim() || !currentUserId || !replyingTo) return
        const replyContent = replyText.trim()
        setReplyText('')
        setReplyingTo(null)

        const { user, profile } = await getProfile()
        const optimistic = {
            id: `temp-reply-${Date.now()}`,
            content: replyContent,
            post_id: postId,
            user_id: currentUserId,
            parent_comment_id: replyingTo.id,
            created_at: new Date().toISOString(),
            author: profile || { full_name: user?.user_metadata?.full_name || 'You', avatar_url: null, username: '' }
        }

        setComments(prev => [...prev, optimistic])

        addReply(postId, replyingTo.id, replyContent).catch(() => {
            setComments(prev => prev.filter(c => c.id !== optimistic.id))
        })
    }

    // Delete a comment or reply
    const handleDelete = (commentId: string) => {
        const deleted = comments.find(c => c.id === commentId)
        setComments(prev => prev.filter(c => c.id !== commentId && c.parent_comment_id !== commentId))
        onCountChange?.((comments.length || 1) - 1)
        deleteComment(commentId).catch(() => {
            if (deleted) setComments(prev => [...prev, deleted])
            onCountChange?.(comments.length || 0)
        })
    }

    // Split into top-level and replies
    const topLevel = comments.filter(c => !c.parent_comment_id)
    const repliesOf = (parentId: string) => comments.filter(c => c.parent_comment_id === parentId)

    return (
        <div className="border-t border-gray-50 dark:border-[#262626] px-4 py-3">
            {isLoading ? (
                <div className="space-y-3">
                    {[...Array(2)].map((_, i) => (
                        <div key={i} className="flex gap-2">
                            <div className="w-7 h-7 rounded-full bg-gray-200 dark:bg-[#2A2A2A] animate-pulse" />
                            <div className="flex-1 space-y-1.5">
                                <div className="h-3 w-20 bg-gray-200 dark:bg-[#2A2A2A] animate-pulse rounded" />
                                <div className="h-2.5 w-32 bg-gray-200 dark:bg-[#2A2A2A] animate-pulse rounded" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {topLevel.map(comment => {
                        const author = comment.author?.[0] || comment.author || {}
                        const replies = repliesOf(comment.id)
                        return (
                            <div key={comment.id}>
                                {/* Parent comment */}
                                <div className="flex gap-2 group">
                                    <Link href={`/network/profile/${comment.user_id}`}>
                                        <div className="w-7 h-7 rounded-full bg-gray-100 dark:bg-[#262626] overflow-hidden flex-shrink-0">
                                            {author.avatar_url
                                                ? <img src={author.avatar_url} className="w-full h-full object-cover" alt="" />
                                                : <div className="w-full h-full flex items-center justify-center text-xs font-black text-gray-300">{author.full_name?.charAt(0)}</div>
                                            }
                                        </div>
                                    </Link>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs">
                                            <Link href={`/network/profile/${comment.user_id}`} className="font-bold text-gray-900 dark:text-white hover:underline">{author.full_name}</Link>
                                            {' '}
                                            <span className="text-gray-600 dark:text-gray-300 font-medium">{comment.content}</span>
                                        </p>
                                        <div className="flex items-center gap-3 mt-0.5">
                                            <p className="text-[10px] text-gray-400">{getTimeAgo(comment.created_at)}</p>
                                            {currentUserId && (
                                                <button
                                                    onClick={() => setReplyingTo({ id: comment.id, name: author.full_name })}
                                                    className="text-[10px] font-bold text-gray-400 hover:text-[#E8623A] transition-colors"
                                                >
                                                    Reply
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    {currentUserId === comment.user_id && (
                                        <button onClick={() => handleDelete(comment.id)} className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-500 transition-all flex-shrink-0">
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    )}
                                </div>

                                {/* Replies (indented) */}
                                {replies.length > 0 && (
                                    <div className="ml-9 mt-2 space-y-2 border-l-2 border-gray-100 dark:border-[#262626] pl-3">
                                        {replies.map(reply => {
                                            const replyAuthor = reply.author?.[0] || reply.author || {}
                                            return (
                                                <div key={reply.id} className="flex gap-2 group">
                                                    <Link href={`/network/profile/${reply.user_id}`}>
                                                        <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-[#262626] overflow-hidden flex-shrink-0">
                                                            {replyAuthor.avatar_url
                                                                ? <img src={replyAuthor.avatar_url} className="w-full h-full object-cover" alt="" />
                                                                : <div className="w-full h-full flex items-center justify-center text-[10px] font-black text-gray-300">{replyAuthor.full_name?.charAt(0)}</div>
                                                            }
                                                        </div>
                                                    </Link>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-xs">
                                                            <Link href={`/network/profile/${reply.user_id}`} className="font-bold text-gray-900 dark:text-white hover:underline">{replyAuthor.full_name}</Link>
                                                            {' '}
                                                            <span className="text-gray-600 dark:text-gray-300 font-medium">{reply.content}</span>
                                                        </p>
                                                        <p className="text-[10px] text-gray-400 mt-0.5">{getTimeAgo(reply.created_at)}</p>
                                                    </div>
                                                    {currentUserId === reply.user_id && (
                                                        <button onClick={() => handleDelete(reply.id)} className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-500 transition-all flex-shrink-0">
                                                            <Trash2 className="w-3 h-3" />
                                                        </button>
                                                    )}
                                                </div>
                                            )
                                        })}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}

            {/* Reply input — shows when replying to a specific comment */}
            {replyingTo && currentUserId && (
                <div className="mt-3 bg-gray-50 dark:bg-[#222] rounded-xl px-3 py-2">
                    <div className="flex items-center gap-1 mb-1">
                        <CornerDownRight className="w-3 h-3 text-[#E8623A]" />
                        <span className="text-[10px] font-bold text-[#E8623A]">Replying to {replyingTo.name}</span>
                        <button onClick={() => { setReplyingTo(null); setReplyText('') }} className="ml-auto text-[10px] text-gray-400 hover:text-gray-600 font-bold">Cancel</button>
                    </div>
                    <div className="flex gap-2 items-center">
                        <input
                            ref={replyRef}
                            type="text"
                            value={replyText}
                            onChange={e => setReplyText(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSendReply()}
                            placeholder={`Reply to ${replyingTo.name}...`}
                            className="flex-1 bg-transparent border-none text-sm font-medium focus:outline-none dark:text-white placeholder:text-gray-400"
                        />
                        {replyText.trim() && (
                            <button onClick={handleSendReply} className="text-[#E8623A] font-bold text-sm hover:opacity-80">
                                Post
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Main comment input */}
            {currentUserId ? (
                <div className="flex gap-2 mt-3 items-center border-t border-gray-50 dark:border-[#262626] pt-3">
                    <input
                        ref={inputRef}
                        type="text"
                        value={newComment}
                        onChange={e => setNewComment(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSend()}
                        placeholder="Add a comment..."
                        className="flex-1 bg-transparent border-none text-sm font-medium focus:outline-none dark:text-white placeholder:text-gray-400"
                    />
                    {newComment.trim() && (
                        <button onClick={handleSend} className="text-[#E8623A] font-bold text-sm hover:opacity-80 transition-opacity">
                            Post
                        </button>
                    )}
                </div>
            ) : (
                <Link href="/network/join" className="block mt-3 text-center text-xs font-bold text-[#E8623A] hover:underline">
                    Log in to comment
                </Link>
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
    return `${Math.floor(hours / 24)}d`
}
