'use client'

import { useState, useEffect } from 'react'
import { formatTimeAgo, formatFullDateTime } from '@/lib/blogs'

interface Props {
    dateString?: string
    className?: string
    showFullTooltip?: boolean
    prefix?: string
}

export default function BlogTimeAgo({ dateString, className = '', showFullTooltip = true, prefix = '' }: Props) {
    const [timeAgo, setTimeAgo] = useState(() => formatTimeAgo(dateString))

    useEffect(() => {
        setTimeAgo(formatTimeAgo(dateString))

        // Re-calculate live relative time every 30 seconds for live accuracy
        const interval = setInterval(() => {
            setTimeAgo(formatTimeAgo(dateString))
        }, 30000)

        return () => clearInterval(interval)
    }, [dateString])

    return (
        <span
            suppressHydrationWarning
            className={`tabular-nums ${className}`}
            title={showFullTooltip && dateString ? `Published on ${formatFullDateTime(dateString)}` : undefined}
        >
            {prefix}{timeAgo}
        </span>
    )
}
