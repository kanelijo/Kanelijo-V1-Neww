'use client'

import { useState, useEffect, useRef } from 'react'
import { Plus, Loader2 } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { addStory } from '@/app/network/feed/story-actions'
import StoryViewer from './StoryViewer'

interface StoriesBarProps {
    currentUserId: string
}

export default function StoriesBar({ currentUserId }: StoriesBarProps) {
    const [storyGroups, setStoryGroups] = useState<any[]>([])
    const [viewerData, setViewerData] = useState<any>(null)
    const [isUploading, setIsUploading] = useState(false)
    const [uploadError, setUploadError] = useState('')
    const fileRef = useRef<HTMLInputElement>(null)
    const supabase = createClient()

    // Load stories using direct client-side query — faster and doesn't require server action
    const loadStories = async () => {
        try {
            // Get following IDs
            const { data: connections } = await supabase
                .from('zenza_connections')
                .select('following_id')
                .eq('follower_id', currentUserId)

            const followingIds = connections?.map(c => c.following_id) || []
            const allIds = [currentUserId, ...followingIds]

            const now = new Date().toISOString()

            // Step 1: fetch stories WITHOUT join (FK doesn't exist in schema cache)
            const { data: stories, error } = await supabase
                .from('zenza_stories')
                .select('id, user_id, image_url, caption, created_at, expires_at')
                .in('user_id', allIds)
                .gt('expires_at', now)
                .order('created_at', { ascending: false })

            if (error) { console.error('Stories error:', error.message); return }
            if (!stories || stories.length === 0) { setStoryGroups([]); return }

            // Step 2: fetch author profiles separately
            const userIds = [...new Set(stories.map(s => s.user_id))]
            const { data: profiles } = await supabase
                .from('network_profiles')
                .select('user_id, full_name, avatar_url, username')
                .in('user_id', userIds)

            const profileMap: Record<string, any> = {}
            for (const p of profiles || []) profileMap[p.user_id] = p

            // Step 3: group by user
            const grouped: Record<string, { user: any; stories: any[] }> = {}
            for (const story of stories) {
                const uid = story.user_id
                if (!grouped[uid]) grouped[uid] = { user: profileMap[uid] || { user_id: uid, full_name: 'User', avatar_url: null }, stories: [] }
                grouped[uid].stories.push(story)
            }
            setStoryGroups(Object.values(grouped))
        } catch (err) {
            console.error('Failed to load stories:', err)
        }
    }

    useEffect(() => {
        loadStories()
    }, [currentUserId])

    const handleAddStory = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        // Reset the input so the same file can be re-selected
        if (fileRef.current) fileRef.current.value = ''

        setIsUploading(true)
        setUploadError('')

        try {
            const signRes = await fetch('/api/cloudinary-sign')
            if (!signRes.ok) throw new Error('Upload sign failed')
            const { timestamp, signature, folder, apiKey, cloudName } = await signRes.json()

            const fd = new FormData()
            fd.append('file', file)
            fd.append('api_key', apiKey)
            fd.append('timestamp', timestamp)
            fd.append('signature', signature)
            fd.append('folder', folder)

            const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                method: 'POST',
                body: fd
            })

            if (!res.ok) throw new Error('Cloudinary upload failed')

            const { secure_url } = await res.json()
            const optimizedUrl = secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_1080/')

            const result = await addStory(optimizedUrl)
            if (!result.success) throw new Error(result.error || 'Story save failed')

            // Reload stories immediately after upload
            await loadStories()
        } catch (err: any) {
            console.error('Story upload error:', err)
            setUploadError('Failed to upload story. Please try again.')
            setTimeout(() => setUploadError(''), 4000)
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
                {/* Add Story */}
                <div className="flex-shrink-0 text-center">
                    <button
                        onClick={() => fileRef.current?.click()}
                        disabled={isUploading}
                        className={`w-16 h-16 rounded-full border-2 flex items-center justify-center transition-all
                            ${isUploading
                                ? 'bg-orange-50 border-[#E8623A] dark:bg-orange-900/20'
                                : 'bg-gray-50 dark:bg-[#262626] border-dashed border-gray-300 dark:border-[#363636] hover:border-[#E8623A]'
                            }`}
                    >
                        {isUploading
                            ? <Loader2 className="w-5 h-5 text-[#E8623A] animate-spin" />
                            : <Plus className="w-6 h-6 text-gray-400" />
                        }
                    </button>
                    <p className="text-[10px] font-bold text-gray-400 mt-1">
                        {isUploading ? 'Uploading...' : 'Your Story'}
                    </p>
                    <input
                        type="file"
                        ref={fileRef}
                        hidden
                        accept="image/*,video/*"
                        onChange={handleAddStory}
                    />
                </div>

                {/* Story circles */}
                {storyGroups.map((group, i) => (
                    <div
                        key={`story-group-${i}-${group.user?.user_id}`}
                        className="flex-shrink-0 text-center cursor-pointer"
                        onClick={() => setViewerData(group)}
                    >
                        <div className="w-16 h-16 rounded-full p-[3px] bg-gradient-to-br from-[#E8623A] via-[#F0994E] to-[#D4451A]">
                            <div className="w-full h-full rounded-full bg-white dark:bg-[#1A1A1A] p-[2px]">
                                <div className="w-full h-full rounded-full bg-gray-100 dark:bg-[#262626] overflow-hidden">
                                    {group.user?.avatar_url
                                        ? <img src={group.user.avatar_url} className="w-full h-full object-cover" alt="" />
                                        : <div className="w-full h-full flex items-center justify-center text-sm font-black text-gray-300">{group.user?.full_name?.charAt(0)}</div>
                                    }
                                </div>
                            </div>
                        </div>
                        <p className="text-[10px] font-bold text-gray-600 dark:text-gray-400 mt-1 truncate w-16">
                            {group.user?.full_name?.split(' ')[0] || 'User'}
                        </p>
                    </div>
                ))}
            </div>

            {/* Upload error */}
            {uploadError && (
                <div className="text-xs text-red-500 font-medium px-1 -mt-1 mb-1">{uploadError}</div>
            )}

            {viewerData && (
                <StoryViewer
                    stories={viewerData.stories}
                    user={viewerData.user}
                    onClose={() => setViewerData(null)}
                    currentUserId={currentUserId}
                />
            )}
        </>
    )
}
