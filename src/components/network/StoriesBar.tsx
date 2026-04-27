'use client'

import { useState, useEffect, useRef } from 'react'
import { Plus, Loader2 } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { addStory, getActiveStories } from '@/app/network/feed/story-actions'
import { getFollowingIds } from '@/app/network/connection-actions'
import StoryViewer from './StoryViewer'

interface StoriesBarProps {
    currentUserId: string
}

export default function StoriesBar({ currentUserId }: StoriesBarProps) {
    const [storyGroups, setStoryGroups] = useState<any[]>([])
    const [viewerData, setViewerData] = useState<any>(null)
    const [isUploading, setIsUploading] = useState(false)
    const fileRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        const load = async () => {
            const ids = await getFollowingIds(currentUserId)
            const allIds = [currentUserId, ...ids]
            const groups = await getActiveStories(allIds)
            setStoryGroups(groups)
        }
        load()
    }, [currentUserId])

    const handleAddStory = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        setIsUploading(true)
        try {
            const signRes = await fetch('/api/cloudinary-sign')
            if (!signRes.ok) throw new Error('Upload error')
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
                await addStory(secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_1080/'))
                // Reload
                const ids = await getFollowingIds(currentUserId)
                const groups = await getActiveStories([currentUserId, ...ids])
                setStoryGroups(groups)
            }
        } catch {} finally { setIsUploading(false) }
    }

    return (
        <>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
                {/* Add Story */}
                <div className="flex-shrink-0 text-center">
                    <button onClick={() => fileRef.current?.click()} disabled={isUploading} className="w-16 h-16 rounded-full bg-gray-50 dark:bg-[#262626] border-2 border-dashed border-gray-300 dark:border-[#363636] flex items-center justify-center hover:border-[#E8623A] transition-colors">
                        {isUploading ? <Loader2 className="w-5 h-5 text-gray-400 animate-spin" /> : <Plus className="w-6 h-6 text-gray-400" />}
                    </button>
                    <p className="text-[10px] font-bold text-gray-400 mt-1">Your Story</p>
                    <input type="file" ref={fileRef} hidden accept="image/*" onChange={handleAddStory} />
                </div>

                {/* Story circles */}
                {storyGroups.map((group, i) => (
                    <div key={i} className="flex-shrink-0 text-center cursor-pointer" onClick={() => setViewerData(group)}>
                        <div className="w-16 h-16 rounded-full p-[3px] bg-gradient-to-br from-[#E8623A] via-[#F0994E] to-[#D4451A]">
                            <div className="w-full h-full rounded-full bg-white dark:bg-[#1A1A1A] p-[2px]">
                                <div className="w-full h-full rounded-full bg-gray-100 dark:bg-[#262626] overflow-hidden">
                                    {group.user?.avatar_url ? <img src={group.user.avatar_url} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center text-sm font-black text-gray-300">{group.user?.full_name?.charAt(0)}</div>}
                                </div>
                            </div>
                        </div>
                        <p className="text-[10px] font-bold text-gray-600 dark:text-gray-400 mt-1 truncate w-16">{group.user?.full_name?.split(' ')[0]}</p>
                    </div>
                ))}
            </div>

            {viewerData && <StoryViewer stories={viewerData.stories} user={viewerData.user} onClose={() => setViewerData(null)} currentUserId={currentUserId} />}
        </>
    )
}
