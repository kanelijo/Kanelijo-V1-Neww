'use client'

import { useState, useEffect } from 'react'
import { addComment, deleteComment } from '@/app/network/feed/actions'
import { createClient } from '@/utils/supabase/client'
import { Send, Trash2, Loader2 } from 'lucide-react'

interface CommentSectionProps {
    postId: string
    currentUserId?: string
    onCountChange?: (count: number) => void
}

export default function CommentSection({ postId, currentUserId, onCountChange }: CommentSectionProps) {
    const [comments, setComments] = useState<any[]>([])
    const [newComment, setNewComment] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [isSending, setIsSending] = useState(false)
    const supabase = createClient()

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

    const handleSend = async () => {
        if (!newComment.trim() || !currentUserId) return
        setIsSending(true)
        const result = await addComment(postId, newComment.trim())
        if (result.success) {
            setNewComment('')
            // Refetch
            const { data } = await supabase
                .from('zenza_post_comments')
                .select('*, author:network_profiles!zenza_post_comments_user_id_fkey(full_name, avatar_url, username)')
                .eq('post_id', postId)
                .order('created_at', { ascending: true })
            setComments(data || [])
            onCountChange?.(data?.length || 0)
        }
        setIsSending(false)
    }

    const handleDelete = async (commentId: string) => {
        const result = await deleteComment(commentId)
        if (result.success) {
            setComments(prev => prev.filter(c => c.id !== commentId))
            onCountChange?.((comments.length || 1) - 1)
        }
    }

    return (
        <div className="border-t border-gray-50 dark:border-[#262626] px-4 py-3">
            {isLoading ? (
                <div className="flex justify-center py-4"><Loader2 className="w-5 h-5 text-gray-300 animate-spin" /></div>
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
                                    <p className="text-xs"><span className="font-bold text-gray-900 dark:text-white">{author.full_name}</span> <span className="text-gray-600 dark:text-gray-300 font-medium">{comment.content}</span></p>
                                    <p className="text-[10px] text-gray-400 mt-0.5">{getTimeAgo(comment.created_at)}</p>
                                </div>
                                {currentUserId === comment.user_id && (
                                    <button onClick={() => handleDelete(comment.id)} className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-500 transition-all"><Trash2 className="w-3 h-3" /></button>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}

            {currentUserId && (
                <div className="flex gap-2 mt-3">
                    <input type="text" value={newComment} onChange={e => setNewComment(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Add a comment..." className="flex-1 bg-gray-50 dark:bg-[#262626] border border-gray-200 dark:border-[#363636] rounded-xl px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-gray-900 dark:text-white" />
                    <button onClick={handleSend} disabled={isSending || !newComment.trim()} className="p-2.5 bg-[#E8623A] text-white rounded-xl hover:bg-[#D4451A] transition-colors disabled:opacity-30">
                        {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </button>
                </div>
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
