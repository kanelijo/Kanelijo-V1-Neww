'use client'

import { useState, useEffect } from 'react'
import { getZenZaStats, getReportedContent, getRecentProfiles, adminDeletePost, adminDeleteProfile } from './zenza-actions'
import { Users, FileText, Link2, Image, MessageCircle, Trash2, Eye, Loader2, TrendingUp, UserX, AlertTriangle } from 'lucide-react'

export default function ZenZaModerationTab() {
    const [stats, setStats] = useState<any>(null)
    const [posts, setPosts] = useState<any[]>([])
    const [profiles, setProfiles] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [activeView, setActiveView] = useState<'overview' | 'posts' | 'profiles'>('overview')
    const [deletingId, setDeletingId] = useState<string | null>(null)

    useEffect(() => {
        const load = async () => {
            const [s, p, pr] = await Promise.all([getZenZaStats(), getReportedContent(), getRecentProfiles()])
            setStats(s)
            setPosts(p)
            setProfiles(pr)
            setLoading(false)
        }
        load()
    }, [])

    const handleDeletePost = async (postId: string) => {
        if (!confirm('Delete this post permanently? This cannot be undone.')) return
        setDeletingId(postId)
        const result = await adminDeletePost(postId)
        if (result.success) {
            setPosts(prev => prev.filter(p => p.id !== postId))
        } else {
            alert('Failed to delete: ' + result.error)
        }
        setDeletingId(null)
    }

    const handleDeleteProfile = async (userId: string, name: string) => {
        if (!confirm(`Remove "${name}" and ALL their content from ZenZa? This is irreversible.`)) return
        setDeletingId(userId)
        const result = await adminDeleteProfile(userId)
        if (result.success) {
            setProfiles(prev => prev.filter(p => p.user_id !== userId))
        } else {
            alert('Failed to remove: ' + result.error)
        }
        setDeletingId(null)
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-[#E83A30]" />
                <p className="text-sm text-gray-400 font-medium">Loading ZenZa data...</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-6 text-white">
                <h2 className="text-xl font-black flex items-center gap-2">
                    <span className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] bg-clip-text text-transparent">ZenZa</span> Moderation
                </h2>
                <p className="text-gray-400 text-sm mt-1 font-medium">Manage the social ecosystem from here</p>
            </div>

            {/* Stats Grid */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                        { label: 'Total Profiles', value: stats.totalProfiles, sub: `+${stats.newProfiles} this week`, icon: Users, color: 'text-blue-600 bg-blue-50' },
                        { label: 'Total Posts', value: stats.totalPosts, sub: `+${stats.newPosts} this week`, icon: FileText, color: 'text-green-600 bg-green-50' },
                        { label: 'Connections', value: stats.totalConnections, sub: 'Total pairs', icon: Link2, color: 'text-purple-600 bg-purple-50' },
                        { label: 'Messages', value: stats.totalMessages, sub: 'Total sent', icon: MessageCircle, color: 'text-orange-600 bg-orange-50' },
                    ].map(s => (
                        <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
                                <s.icon className="w-5 h-5" />
                            </div>
                            <p className="text-2xl font-black text-gray-900">{s.value}</p>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-0.5">{s.label}</p>
                            <p className="text-[11px] text-green-600 font-bold mt-1 flex items-center gap-1">
                                <TrendingUp className="w-3 h-3" /> {s.sub}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {/* View Toggle */}
            <div className="flex gap-2 bg-gray-100 rounded-2xl p-1">
                {(['overview', 'posts', 'profiles'] as const).map(v => (
                    <button
                        key={v}
                        onClick={() => setActiveView(v)}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all capitalize ${activeView === v ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        {v === 'overview' ? '📊 Overview' : v === 'posts' ? '📝 Posts' : '👤 Profiles'}
                    </button>
                ))}
            </div>

            {/* Overview */}
            {activeView === 'overview' && (
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                    <h3 className="text-lg font-black text-gray-900 mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button onClick={() => setActiveView('posts')} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-orange-200 hover:bg-orange-50/30 transition-all text-left">
                            <div className="bg-[#E83A30] p-3 rounded-xl text-white"><FileText className="w-5 h-5" /></div>
                            <div>
                                <p className="font-bold text-gray-900">Review Posts</p>
                                <p className="text-xs text-gray-500 font-medium">{posts.length} posts to review</p>
                            </div>
                        </button>
                        <button onClick={() => setActiveView('profiles')} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all text-left">
                            <div className="bg-blue-500 p-3 rounded-xl text-white"><Users className="w-5 h-5" /></div>
                            <div>
                                <p className="font-bold text-gray-900">Manage Profiles</p>
                                <p className="text-xs text-gray-500 font-medium">{profiles.length} recent profiles</p>
                            </div>
                        </button>
                    </div>

                    {/* Active stories count */}
                    {stats && (
                        <div className="mt-6 p-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-2xl border border-orange-100">
                            <div className="flex items-center gap-3">
                                <Image className="w-5 h-5 text-orange-500" />
                                <div>
                                    <p className="text-sm font-bold text-gray-900">{stats.totalStories} Active Stories</p>
                                    <p className="text-xs text-gray-500 font-medium">Stories auto-expire after 24 hours</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Posts Moderation */}
            {activeView === 'posts' && (
                <div className="space-y-3">
                    {posts.length === 0 ? (
                        <div className="bg-white rounded-3xl p-12 text-center border border-gray-100">
                            <FileText className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                            <p className="font-bold text-gray-900">No Posts</p>
                        </div>
                    ) : posts.map(post => (
                        <div key={post.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:border-gray-200 transition-colors">
                            <div className="flex items-start gap-3">
                                {/* Author avatar */}
                                <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                                    {post.author?.avatar_url ? (
                                        <img src={post.author.avatar_url} className="w-full h-full object-cover" alt="" />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-[#E83A30] to-[#F0994E] flex items-center justify-center text-white font-black">
                                            {post.author?.full_name?.charAt(0) || '?'}
                                        </div>
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-bold text-gray-900 text-sm">{post.author?.full_name || 'Unknown'}</span>
                                        <span className="text-xs text-gray-400">@{post.author?.username || '—'}</span>
                                    </div>
                                    <p className="text-sm text-gray-700 line-clamp-3">{post.content}</p>

                                    {post.images?.length > 0 && (
                                        <div className="flex gap-1 mt-2">
                                            {post.images.slice(0, 3).map((img: string, i: number) => (
                                                <div key={i} className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden">
                                                    <img src={img} className="w-full h-full object-cover" alt="" />
                                                </div>
                                            ))}
                                            {post.images.length > 3 && <span className="text-xs text-gray-400 self-center ml-1">+{post.images.length - 3}</span>}
                                        </div>
                                    )}

                                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400 font-medium">
                                        <span>❤️ {post.likes_count || 0}</span>
                                        <span>💬 {post.comments_count || 0}</span>
                                        <span>{new Date(post.created_at).toLocaleDateString()}</span>
                                    </div>
                                </div>

                                {/* Delete button */}
                                <button
                                    onClick={() => handleDeletePost(post.id)}
                                    disabled={deletingId === post.id}
                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors flex-shrink-0"
                                    title="Delete Post"
                                >
                                    {deletingId === post.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Profiles Moderation */}
            {activeView === 'profiles' && (
                <div className="space-y-3">
                    {profiles.length === 0 ? (
                        <div className="bg-white rounded-3xl p-12 text-center border border-gray-100">
                            <Users className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                            <p className="font-bold text-gray-900">No Profiles</p>
                        </div>
                    ) : profiles.map(p => (
                        <div key={p.user_id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:border-gray-200 transition-colors">
                            <div className="flex items-center gap-3">
                                {/* Avatar */}
                                <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                                    {p.avatar_url ? (
                                        <img src={p.avatar_url} className="w-full h-full object-cover" alt="" />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-[#E83A30] to-[#F0994E] flex items-center justify-center text-white font-black text-lg">
                                            {p.full_name?.charAt(0)?.toUpperCase() || '?'}
                                        </div>
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-gray-900 text-sm truncate">{p.full_name}</p>
                                    <p className="text-xs text-gray-400 truncate">@{p.username} · {p.role_category}{p.sub_role ? ` / ${p.sub_role}` : ''}</p>
                                    <p className="text-xs text-gray-500 mt-0.5 font-medium">
                                        {p.gender === 'male' ? '♂' : p.gender === 'female' ? '♀' : '⚧'} · Joined {new Date(p.created_at).toLocaleDateString()}
                                    </p>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    <a
                                        href={`/network/profile/${p.user_id}`}
                                        target="_blank"
                                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                                        title="View Profile"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </a>
                                    <button
                                        onClick={() => handleDeleteProfile(p.user_id, p.full_name)}
                                        disabled={deletingId === p.user_id}
                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                                        title="Remove Profile"
                                    >
                                        {deletingId === p.user_id ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserX className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Warning */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                    <p className="text-sm font-bold text-amber-800">Admin Actions are Permanent</p>
                    <p className="text-xs text-amber-700 font-medium mt-0.5">Deleting posts or profiles removes all associated data (likes, comments, connections). Always verify before taking action.</p>
                </div>
            </div>
        </div>
    )
}
