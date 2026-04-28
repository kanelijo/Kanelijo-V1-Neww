'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import ConnectButton from '@/components/network/ConnectButton'
import ZenZaBottomNav from '@/components/network/ZenZaBottomNav'
import { Search, SlidersHorizontal, X, ChevronDown, Loader2, Users } from 'lucide-react'
import Link from 'next/link'

const ROLE_OPTIONS = ['Tech / Developer', 'Design', 'Content Creation', 'Marketing', 'Business / Founder', 'Investor', 'Community']
const SUB_ROLES: Record<string, string[]> = {
    'Tech / Developer': ['Frontend', 'Backend', 'Full-Stack', 'DevOps', 'Mobile', 'AI/ML', 'Data Science', 'Blockchain', 'Cloud', 'Cybersecurity'],
    'Design': ['UI/UX', 'Graphic Design', 'Sketch', 'Art', 'Painting', 'Motion Graphics', '3D/Blender', 'Logo/Branding'],
    'Content Creation': ['Video Editing', 'YouTube', 'Blogging', 'Podcasting', 'Social Media', 'Reels/Shorts', 'Photography'],
    'Marketing': ['SEO', 'Growth Hacking', 'Paid Ads', 'Email Marketing', 'Influencer Marketing', 'Brand Strategy'],
    'Business / Founder': ['Startup Founder', 'Product Manager', 'Operations', 'Strategy', 'Finance', 'Sales', 'HR'],
    'Investor': ['Angel Investor', 'VC', 'Mentor', 'Advisor'],
    'Community': ['Community Manager', 'Event Organizer', 'Educator', 'Speaker'],
}

export default function DiscoverPage() {
    const [profiles, setProfiles] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [currentUser, setCurrentUser] = useState<any>(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [showFilters, setShowFilters] = useState(false)
    const [filters, setFilters] = useState({ role: '', subRole: '', gender: '', lookingFor: '' })
    const supabase = createClient()

    const fetchProfiles = useCallback(async () => {
        setIsLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        setCurrentUser(user)

        let query = supabase.from('network_profiles').select('*').eq('is_active', true).order('created_at', { ascending: false }).limit(100)

        if (filters.role) query = query.ilike('role_category', `${filters.role}%`)
        if (filters.role && filters.subRole) query = query.ilike('role_category', `%${filters.subRole}%`)
        if (filters.gender) query = query.eq('gender', filters.gender)
        if (filters.lookingFor) query = query.ilike('looking_for', `%${filters.lookingFor}%`)

        const { data } = await query
        let result = data || []

        if (user) {
            const [{ data: followingData }, { data: followersData }] = await Promise.all([
                supabase.from('zenza_connections').select('following_id').eq('follower_id', user.id),
                supabase.from('zenza_connections').select('follower_id').eq('following_id', user.id)
            ])
            const followingSet = new Set(followingData?.map(f => f.following_id) || [])
            const followerSet = new Set(followersData?.map(f => f.follower_id) || [])

            result = result.map(p => {
                const isFollowing = followingSet.has(p.user_id)
                const isFollower = followerSet.has(p.user_id)
                let state = 'none'
                if (isFollowing && isFollower) state = 'mutual'
                else if (isFollowing) state = 'following'
                else if (isFollower) state = 'follower'
                return { ...p, connectionState: state }
            })
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase()
            result = result.filter(p =>
                p.full_name?.toLowerCase().includes(q) ||
                p.username?.toLowerCase().includes(q) ||
                p.role_category?.toLowerCase().includes(q) ||
                p.skills?.some((s: string) => s.toLowerCase().includes(q)) ||
                p.bio?.toLowerCase().includes(q)
            )
        }

        setProfiles(result)
        setIsLoading(false)
    }, [supabase, searchQuery, filters])

    const initialLoadRef = useRef(true)

    useEffect(() => {
        if (initialLoadRef.current) {
            initialLoadRef.current = false
            fetchProfiles()
            return
        }
        const timeout = setTimeout(fetchProfiles, 300)
        return () => clearTimeout(timeout)
    }, [fetchProfiles])

    const clearFilters = () => setFilters({ role: '', subRole: '', gender: '', lookingFor: '' })
    const hasFilters = filters.role || filters.gender || filters.lookingFor

    return (
        <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0A0A0A] pb-20">
            {/* Top Bar */}
            <div className="sticky top-0 z-40 bg-white/80 dark:bg-[#1A1A1A]/80 backdrop-blur-xl border-b border-gray-100 dark:border-[#363636]">
                <div className="max-w-lg mx-auto px-4 py-3">
                    <div className="flex gap-2">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search name, skill, role..." className="w-full pl-10 pr-4 py-2.5 bg-gray-100 dark:bg-[#262626] border-0 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-gray-900 dark:text-white" />
                            {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"><X className="w-4 h-4" /></button>}
                        </div>
                        <button onClick={() => setShowFilters(!showFilters)} className={`p-2.5 rounded-xl transition-colors ${hasFilters ? 'bg-[#E8623A] text-white' : 'bg-gray-100 dark:bg-[#262626] text-gray-500 hover:text-gray-900'}`}>
                            <SlidersHorizontal className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Filter Panel */}
                    {showFilters && (
                        <div className="mt-3 p-4 bg-gray-50 dark:bg-[#262626] rounded-2xl space-y-3 animate-in slide-in-from-top-2 duration-200">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-gray-500 uppercase">Filters</span>
                                {hasFilters && <button onClick={clearFilters} className="text-xs font-bold text-[#E8623A]">Clear All</button>}
                            </div>

                            {/* Role */}
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase">Role</label>
                                <div className="flex flex-wrap gap-1.5 mt-1">
                                    {ROLE_OPTIONS.map(role => (
                                        <button key={role} onClick={() => setFilters(f => ({ ...f, role: f.role === role ? '' : role, subRole: '' }))}
                                            className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${filters.role === role ? 'bg-gray-900 text-white' : 'bg-white dark:bg-[#363636] text-gray-500 border border-gray-200 dark:border-[#363636]'}`}>
                                            {role.split(' / ')[0]}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Sub-Role */}
                            {filters.role && SUB_ROLES[filters.role] && (
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase">Specialization</label>
                                    <div className="flex flex-wrap gap-1.5 mt-1">
                                        {SUB_ROLES[filters.role].map(sub => (
                                            <button key={sub} onClick={() => setFilters(f => ({ ...f, subRole: f.subRole === sub ? '' : sub }))}
                                                className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-all ${filters.subRole === sub ? 'bg-[#E8623A] text-white' : 'bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400'}`}>
                                                {sub}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Gender */}
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase">Gender</label>
                                <div className="flex gap-2 mt-1">
                                    {['Male', 'Female'].map(g => (
                                        <button key={g} onClick={() => setFilters(f => ({ ...f, gender: f.gender === g ? '' : g }))}
                                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${filters.gender === g ? 'bg-gray-900 text-white' : 'bg-white dark:bg-[#363636] text-gray-500 border border-gray-200 dark:border-[#363636]'}`}>
                                            {g}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="max-w-lg mx-auto px-4 pt-4">
                {isLoading ? (
                    <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-[#E8623A] animate-spin" /></div>
                ) : profiles.length > 0 ? (
                    <div className="space-y-3">
                        <p className="text-xs font-bold text-gray-400 uppercase">{profiles.length} Builder{profiles.length !== 1 ? 's' : ''}</p>
                        {profiles.map(p => (
                            <Link key={p.user_id} href={`/network/profile/${p.user_id}`} className="flex items-center gap-3 p-4 bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-[#363636] rounded-2xl hover:shadow-md transition-all">
                                <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-[#262626] overflow-hidden flex-shrink-0">
                                    {p.avatar_url ? <img src={p.avatar_url} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center text-lg font-black text-gray-300">{p.full_name?.charAt(0)}</div>}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{p.full_name}</p>
                                    <p className="text-xs text-gray-400 truncate">{p.username ? `@${p.username} · ` : ''}{p.role_category?.split(' — ')[0]}</p>
                                    {p.skills?.length > 0 && (
                                        <div className="flex gap-1 mt-1 overflow-hidden">
                                            {p.skills.slice(0, 3).map((s: string) => <span key={s} className="px-1.5 py-0.5 bg-gray-50 dark:bg-[#262626] text-gray-400 text-[10px] font-bold rounded">{s}</span>)}
                                        </div>
                                    )}
                                </div>
                                {currentUser && (
                                    <div onClick={e => e.preventDefault()}>
                                        <ConnectButton targetUserId={p.user_id} currentUserId={currentUser.id} initialState={p.connectionState} size="sm" />
                                    </div>
                                )}
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="py-20 text-center">
                        <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-400 font-bold">No builders found</p>
                        <p className="text-gray-400 text-sm mt-1">Try different filters or search terms.</p>
                    </div>
                )}
            </div>

            <ZenZaBottomNav />
        </div>
    )
}
