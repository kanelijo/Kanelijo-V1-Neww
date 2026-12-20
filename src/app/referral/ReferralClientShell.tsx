'use client'

import React, { useState } from 'react'
import ReferralRegistration from './ReferralRegistration'
import ReferralDashboard from './ReferralDashboard'

interface ReferralClientShellProps {
    user: {
        id: string
        email?: string
        user_metadata?: Record<string, any>
    }
    initialProfile: any
    initialReferrerProfile: any
    initialRooms: any[]
    initialPayouts: any[]
    initialLeaderboard: any[]
    hasInitialData: boolean
}

export default function ReferralClientShell({
    user,
    initialProfile,
    initialReferrerProfile,
    initialRooms,
    initialPayouts,
    initialLeaderboard,
    hasInitialData,
}: ReferralClientShellProps) {
    const [referrerProfile, setReferrerProfile] = useState<any>(initialReferrerProfile)

    if (!referrerProfile) {
        return (
            <ReferralRegistration
                user={user}
                initialProfile={initialProfile}
                onComplete={(newProfile: any) => setReferrerProfile(newProfile)}
            />
        )
    }

    return (
        <ReferralDashboard
            user={user}
            profile={referrerProfile}
            setProfile={setReferrerProfile}
            initialRooms={initialRooms}
            initialPayouts={initialPayouts}
            initialLeaderboard={initialLeaderboard}
            hasInitialData={hasInitialData}
        />
    )
}
