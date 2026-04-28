'use client'

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Instagram-style skeleton screens for ZenZa
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const shimmer = "animate-pulse bg-gray-200 dark:bg-[#2A2A2A] rounded"

export function PostCardSkeleton() {
    return (
        <div className="bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-[#262626] rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-3 p-4 pb-3">
                <div className={`w-10 h-10 rounded-full ${shimmer}`} />
                <div className="flex-1 space-y-2">
                    <div className={`h-3 w-24 ${shimmer}`} />
                    <div className={`h-2.5 w-16 ${shimmer}`} />
                </div>
            </div>
            {/* Content */}
            <div className="px-4 pb-3 space-y-2">
                <div className={`h-3 w-full ${shimmer}`} />
                <div className={`h-3 w-3/4 ${shimmer}`} />
            </div>
            {/* Image */}
            <div className={`w-full aspect-[4/3] ${shimmer} !rounded-none`} />
            {/* Actions */}
            <div className="flex gap-4 p-4">
                <div className={`h-6 w-12 ${shimmer}`} />
                <div className={`h-6 w-12 ${shimmer}`} />
                <div className={`h-6 w-12 ${shimmer}`} />
            </div>
        </div>
    )
}

export function FeedSkeleton() {
    return (
        <div className="space-y-4">
            {/* Stories bar skeleton */}
            <div className="flex gap-4 overflow-hidden py-2">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex flex-col items-center gap-1.5 flex-shrink-0">
                        <div className={`w-16 h-16 rounded-full ${shimmer}`} />
                        <div className={`h-2 w-10 ${shimmer}`} />
                    </div>
                ))}
            </div>
            {/* Post skeletons */}
            <PostCardSkeleton />
            <PostCardSkeleton />
        </div>
    )
}

export function ProfileCardSkeleton() {
    return (
        <div className="bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-[#262626] rounded-2xl p-4 flex items-center gap-3">
            <div className={`w-14 h-14 rounded-full ${shimmer}`} />
            <div className="flex-1 space-y-2">
                <div className={`h-3.5 w-28 ${shimmer}`} />
                <div className={`h-2.5 w-20 ${shimmer}`} />
            </div>
            <div className={`h-9 w-24 ${shimmer}`} />
        </div>
    )
}

export function DiscoverSkeleton() {
    return (
        <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
                <ProfileCardSkeleton key={i} />
            ))}
        </div>
    )
}

export function ProfilePageSkeleton() {
    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center gap-6 p-4">
                <div className={`w-20 h-20 rounded-full ${shimmer}`} />
                <div className="flex-1 flex justify-around">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="text-center space-y-1">
                            <div className={`h-5 w-8 mx-auto ${shimmer}`} />
                            <div className={`h-2.5 w-14 ${shimmer}`} />
                        </div>
                    ))}
                </div>
            </div>
            {/* Name + Bio */}
            <div className="px-4 space-y-2">
                <div className={`h-4 w-32 ${shimmer}`} />
                <div className={`h-3 w-48 ${shimmer}`} />
                <div className={`h-3 w-36 ${shimmer}`} />
            </div>
            {/* Button */}
            <div className="px-4">
                <div className={`h-10 w-full ${shimmer}`} />
            </div>
            {/* Grid */}
            <div className="grid grid-cols-3 gap-0.5">
                {[...Array(9)].map((_, i) => (
                    <div key={i} className={`aspect-square ${shimmer} !rounded-none`} />
                ))}
            </div>
        </div>
    )
}

export function MessageListSkeleton() {
    return (
        <div className="space-y-0">
            {[...Array(8)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3 border-b border-gray-50 dark:border-[#262626]">
                    <div className={`w-14 h-14 rounded-full ${shimmer}`} />
                    <div className="flex-1 space-y-2">
                        <div className={`h-3.5 w-28 ${shimmer}`} />
                        <div className={`h-2.5 w-40 ${shimmer}`} />
                    </div>
                    <div className={`h-2.5 w-8 ${shimmer}`} />
                </div>
            ))}
        </div>
    )
}
