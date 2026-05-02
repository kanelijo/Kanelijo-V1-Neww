'use client'

import { useState, useEffect, useRef } from 'react'
import { addComment, deleteComment } from '@/app/network/feed/actions'
import { createClient } from '@/utils/supabase/client'
import { Send, Trash2 } from 'lucide-react'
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
    const supabase = createClient()
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        const fetchComments = async () => {
            const { data } = await supabase
                .from('zenza_post_comments')
                .select('*, author:network_profiles!zenza_post_comments_user_id_fkey(full_name, avatar_url, username)')
                .eq('post_id', postId)
                .order('created_at', { ascending: true })
                .limit(50)
            setComments(data || [])
            setIsLoading(false)
        }
        fetchComments()
    }, [postId, supabase])

    // Optimistic comment: insert into UI immediately, fire-and-forget server call
    const handleSend = async () => {
        if (!newComment.trim() || !currentUserId) return

        const { data: { user } } = await supabase.auth.getUser()
        const { data: profile } = await supabase.from('network_profiles').select('full_name, avatar_url, username').eq('user_id', currentUserId).single()

        const optimisticComment = {
            id: `temp-${Date.now()}`,
            content: newComment.trim(),
            post_id: postId,
            user_id: currentUserId,
            created_at: new Date().toISOString(),
            author: profile || { full_name: user?.user_metadata?.full_name || 'You', avatar_url: null, username: '' }
        }

        const commentText = newComment.trim()
        setComments(prev => [...prev, optimisticComment])
        setNewComment('')
        onCountChange?.((comments.length || 0) + 1)

        // Fire server action
        addComment(postId, commentText).catch(() => {
            // Rollback on failure
            setComments(prev => prev.filter(c => c.id !== optimisticComment.id))
            onCountChange?.(comments.length || 0)
        })
    }

    // Optimistic delete
    const handleDelete = (commentId: string) => {
        const deletedComment = comments.find(c => c.id === commentId)
        setComments(prev => prev.filter(c => c.id !== commentId))
        onCountChange?.((comments.length || 1) - 1)

        deleteComment(commentId).catch(() => {
            // Rollback
            if (deletedComment) setComments(prev => [...prev, deletedComment])
            onCountChange?.(comments.length || 0)
        })
    }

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
                <div className="space-y-3 max-h-60 overflow-y-auto">
                    {comments.map(comment => {
                        const author = comment.author?.[0] || comment.author || {}
                        return (
                            <div key={comment.id} className="flex gap-2 group">
                                <div className="w-7 h-7 rounded-full bg-gray-100 dark:bg-[#262626] overflow-hidden flex-shrink-0">
                                    {author.avatar_url ? <img src={author.avatar_url} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center text-xs font-black text-gray-300">{author.full_name?.charAt(0)}</div>}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs">
                                        <span className="font-bold text-gray-900 dark:text-white">{author.full_name}</span>{' '}
                                        <span className="text-gray-600 dark:text-gray-300 font-medium">{comment.content}</span>
                                    </p>
                                    <p className="text-[10px] text-gray-400 mt-0.5">{getTimeAgo(comment.created_at)}</p>
                                </div>
                                {currentUserId === comment.user_id && (
                                    <button onClick={() => handleDelete(comment.id)} className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-500 transition-all">
                                        <Trash2 className="w-3 h-3" />
                                    </button>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}

            {currentUserId ? (
                <div className="flex gap-2 mt-3 items-center">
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
                <Link
                    href="/network/join"
                    className="block mt-3 text-center text-xs font-bold text-[#E8623A] hover:underline"
                >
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
