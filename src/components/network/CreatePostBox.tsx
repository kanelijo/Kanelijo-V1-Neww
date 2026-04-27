'use client'

import { useState, useRef } from 'react'
import { createPost } from '@/app/network/feed/actions'
import { Image as ImageIcon, Link as LinkIcon, X, Loader2, Send } from 'lucide-react'

interface CreatePostBoxProps {
    currentUser: { id: string; full_name?: string; avatar_url?: string }
    onPostCreated?: () => void
}

export default function CreatePostBox({ currentUser, onPostCreated }: CreatePostBoxProps) {
    const [content, setContent] = useState('')
    const [images, setImages] = useState<string[]>([])
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const fileRef = useRef<HTMLInputElement>(null)

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || [])
        if (files.length === 0 || images.length >= 4) return
        setIsUploading(true)
        try {
            for (const file of files.slice(0, 4 - images.length)) {
                const signRes = await fetch('/api/cloudinary-sign')
                if (!signRes.ok) continue
                const { timestamp, signature, folder, apiKey, cloudName } = await signRes.json()
                const fd = new FormData()
                fd.append('file', file)
                fd.append('api_key', apiKey)
                fd.append('timestamp', timestamp)
                fd.append('signature', signature)
                fd.append('folder', folder)
                const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: fd })
                if (res.ok) {
                    const { secure_url } = await res.json()
                    setImages(prev => [...prev, secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_1200/')])
                }
            }
        } catch {} finally { setIsUploading(false) }
    }

    const handleSubmit = async () => {
        if (!content.trim() && images.length === 0) return
        setIsSubmitting(true)
        const result = await createPost(content.trim(), images)
        if (result.success) {
            setContent('')
            setImages([])
            onPostCreated?.()
        }
        setIsSubmitting(false)
    }

    return (
        <div className="bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-[#363636] rounded-2xl p-4">
            <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-[#262626] overflow-hidden flex-shrink-0">
                    {currentUser.avatar_url ? (
                        <img src={currentUser.avatar_url} className="w-full h-full object-cover" alt="" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-sm font-black text-gray-300">{currentUser.full_name?.charAt(0)}</div>
                    )}
                </div>
                <div className="flex-1">
                    <textarea
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        placeholder="What's on your mind?"
                        className="w-full bg-transparent text-gray-900 dark:text-white placeholder-gray-400 font-medium text-sm resize-none focus:outline-none min-h-[60px]"
                        rows={2}
                    />
                    {images.length > 0 && (
                        <div className="flex gap-2 mt-2 flex-wrap">
                            {images.map((img, i) => (
                                <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden">
                                    <img src={img} className="w-full h-full object-cover" alt="" />
                                    <button onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 w-5 h-5 bg-black/60 text-white rounded-full flex items-center justify-center"><X className="w-3 h-3" /></button>
                                </div>
                            ))}
                        </div>
                    )}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-[#363636]">
                        <div className="flex gap-1">
                            <button onClick={() => fileRef.current?.click()} disabled={images.length >= 4 || isUploading} className="p-2 text-gray-400 hover:text-[#E8623A] hover:bg-orange-50 rounded-lg transition-colors disabled:opacity-30">
                                {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
                            </button>
                            <input type="file" ref={fileRef} hidden accept="image/*" multiple onChange={handleImageUpload} />
                        </div>
                        <button onClick={handleSubmit} disabled={isSubmitting || (!content.trim() && images.length === 0)} className="px-4 py-2 bg-[#E8623A] hover:bg-[#D4451A] text-white font-bold text-sm rounded-xl transition-all flex items-center gap-1.5 disabled:opacity-30 shadow-sm">
                            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> Post</>}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
