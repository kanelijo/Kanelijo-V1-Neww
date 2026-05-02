'use client'

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'

interface ZenZaState {
    user: any | null
    profile: any | null
    feedPosts: any[]
    feedLoaded: boolean
    isInitialized: boolean
    feedPage: number
    hasMoreFeed: boolean
    followingIds: string[]
}

interface ZenZaContextType extends ZenZaState {
    refreshFeed: () => Promise<void>
    loadMoreFeed: () => Promise<void>
    refreshProfile: () => Promise<void>
    setFeedPosts: (posts: any[]) => void
    updatePostInFeed: (postId: string, updates: Partial<any>) => void
    removePostFromFeed: (postId: string) => void
    prependPostToFeed: (post: any) => void
}

const ZenZaContext = createContext<ZenZaContextType | null>(null)

export function useZenZa() {
    const ctx = useContext(ZenZaContext)
    if (!ctx) throw new Error('useZenZa must be used within ZenZaProvider')
    return ctx
}

export function ZenZaProvider({ children }: { children: React.ReactNode }) {
    const [state, setState] = useState<ZenZaState>({
        user: null,
        profile: null,
        feedPosts: [],
        feedLoaded: false,
        isInitialized: false,
        feedPage: 0,
        hasMoreFeed: true,
        followingIds: [],
    })
    const supabase = createClient()
    const initRef = useRef(false)

    // Initialize: fetch user + profile ONCE
    useEffect(() => {
        if (initRef.current) return
        initRef.current = true

        const init = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) {
                    setState(prev => ({ ...prev, isInitialized: true }))
                    return
                }

                const { data: profile } = await supabase
                    .from('network_profiles')
                    .select('*')
                    .eq('user_id', user.id)
                    .single()

                setState(prev => ({
                    ...prev,
                    user,
                    profile,
                    isInitialized: true,
                }))
            } catch {
                setState(prev => ({ ...prev, isInitialized: true }))
            }
        }
        init()
    }, [])

    const PAGE_SIZE = 20

    const enrichPosts = useCallback(async (postsData: any[], userId: string) => {
        if (!postsData.length) return []
        const authorIds = [...new Set(postsData.map(p => p.user_id))]
        const postIds = postsData.map(p => p.id)
        const [authorsResult, likesResult] = await Promise.all([
            supabase.from('network_profiles').select('user_id, full_name, avatar_url, role_category, username').in('user_id', authorIds),
            supabase.from('zenza_post_likes').select('post_id').eq('user_id', userId).in('post_id', postIds),
        ])
        const profileMap = (authorsResult.data || []).reduce((acc: any, p: any) => { acc[p.user_id] = p; return acc }, {})
        const likedPostIds = new Set(likesResult.data?.map(l => l.post_id) || [])
        return postsData.map(post => ({ ...post, author: profileMap[post.user_id] || null, isLiked: likedPostIds.has(post.id) }))
    }, [supabase])

    const refreshFeed = useCallback(async () => {
        if (!state.user) return
        const { data: connections } = await supabase.from('zenza_connections').select('following_id').eq('follower_id', state.user.id)
        const fIds = connections?.map(c => c.following_id) || []
        const feedUserIds = [state.user.id, ...fIds]
        const { data: postsData } = await supabase.from('zenza_posts').select('*').in('user_id', feedUserIds).order('created_at', { ascending: false }).limit(PAGE_SIZE)

        if ((postsData?.length || 0) > 0) {
            const enriched = await enrichPosts(postsData!, state.user.id)
            setState(prev => ({ ...prev, feedPosts: enriched, feedLoaded: true, feedPage: 0, hasMoreFeed: (postsData?.length || 0) >= PAGE_SIZE, followingIds: fIds }))
        } else {
            // Fresh user / no following — show public posts so feed isn't empty
            const { data: publicPosts } = await supabase
                .from('zenza_posts')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(PAGE_SIZE)
            const enriched = await enrichPosts(publicPosts || [], state.user.id)
            setState(prev => ({ ...prev, feedPosts: enriched, feedLoaded: true, feedPage: 0, hasMoreFeed: false, followingIds: fIds }))
        }
    }, [state.user, supabase, enrichPosts])

    const loadMoreFeed = useCallback(async () => {
        if (!state.user || !state.hasMoreFeed) return
        const nextPage = state.feedPage + 1
        const feedUserIds = [state.user.id, ...state.followingIds]
        const { data: postsData } = await supabase.from('zenza_posts').select('*').in('user_id', feedUserIds).order('created_at', { ascending: false }).range(nextPage * PAGE_SIZE, (nextPage + 1) * PAGE_SIZE - 1)
        const enriched = await enrichPosts(postsData || [], state.user.id)
        setState(prev => ({ ...prev, feedPosts: [...prev.feedPosts, ...enriched], feedPage: nextPage, hasMoreFeed: (postsData?.length || 0) >= PAGE_SIZE }))
    }, [state.user, state.hasMoreFeed, state.feedPage, state.followingIds, supabase, enrichPosts])

    const refreshProfile = useCallback(async () => {
        if (!state.user) return
        const { data } = await supabase.from('network_profiles').select('*').eq('user_id', state.user.id).single()
        if (data) setState(prev => ({ ...prev, profile: data }))
    }, [state.user, supabase])

    const setFeedPosts = useCallback((posts: any[]) => {
        setState(prev => ({ ...prev, feedPosts: posts, feedLoaded: true }))
    }, [])

    const updatePostInFeed = useCallback((postId: string, updates: Partial<any>) => {
        setState(prev => ({
            ...prev,
            feedPosts: prev.feedPosts.map(p => p.id === postId ? { ...p, ...updates } : p),
        }))
    }, [])

    const removePostFromFeed = useCallback((postId: string) => {
        setState(prev => ({
            ...prev,
            feedPosts: prev.feedPosts.filter(p => p.id !== postId),
        }))
    }, [])

    const prependPostToFeed = useCallback((post: any) => {
        setState(prev => ({
            ...prev,
            feedPosts: [post, ...prev.feedPosts],
        }))
    }, [])

    return (
        <ZenZaContext.Provider value={{
            ...state,
            refreshFeed,
            loadMoreFeed,
            refreshProfile,
            setFeedPosts,
            updatePostInFeed,
            removePostFromFeed,
            prependPostToFeed,
        }}>
            {children}
        </ZenZaContext.Provider>
    )
}
