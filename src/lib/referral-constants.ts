export interface ReferralMilestone {
    rooms: number
    label: string
    totalEarned: number
    note: string
    highlight?: boolean
}

export const REFERRAL_MILESTONES: ReferralMilestone[] = [
    { rooms: 1, label: '1st Verified', totalEarned: 5, note: 'First bonus' },
    { rooms: 2, label: '2nd Verified', totalEarned: 10, note: 'Quick payout' },
    { rooms: 3, label: '3rd Verified', totalEarned: 12, note: 'Steady boost' },
    { rooms: 5, label: '5th Verified', totalEarned: 25, note: 'Milestone bump' },
    { rooms: 10, label: '10th Verified', totalEarned: 100, note: 'Super Partner', highlight: true },
]

export const UPI_ID_REGEX = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/

export function validateUpiId(upiId: string): boolean {
    const trimmed = upiId.trim()
    return trimmed.length >= 5 && trimmed.length <= 100 && UPI_ID_REGEX.test(trimmed)
}

export function normalizePhone10(value: string): string {
    return value.replace(/\D/g, '').slice(0, 10)
}

export function computeMinWithdrawal(withdrawalCount: number): number {
    if (withdrawalCount >= 2) return 100
    if (withdrawalCount === 1) return 50
    return 5
}

export function getMilestoneCumulativeTotal(verifiedCount: number): number {
    if (!Number.isFinite(verifiedCount) || verifiedCount <= 0) return 0
    let total = 0
    for (const milestone of REFERRAL_MILESTONES) {
        if (verifiedCount >= milestone.rooms) {
            total = milestone.totalEarned
        }
    }
    return total
}

export function getNextListingCreditAmount(existingActiveOrPendingRoomsCount: number): number {
    const safeCount = Math.max(0, Math.floor(existingActiveOrPendingRoomsCount || 0))
    const before = getMilestoneCumulativeTotal(safeCount)
    const after = getMilestoneCumulativeTotal(safeCount + 1)
    return Math.max(0, after - before)
}

export interface ReferralStats {
    totalListed: number
    pendingVerification: number
    verifiedCount: number
    rejectedCount: number
    totalEarned: number
    totalWithdrawn: number
    pendingPayouts: number
    withdrawable: number
    pendingWallet: number
    minWithdraw: number
}

export function computeReferralStats(
    roomsList: Array<{ status?: string | null }>,
    txList: Array<{ type?: string | null; status?: string | null; amount?: number | string | null }>
): ReferralStats {
    let totalEarned = 0
    let totalWithdrawn = 0
    let pendingPayouts = 0
    let pendingWallet = 0
    let withdrawalCount = 0

    for (const t of txList) {
        const amt = Number(t.amount || 0)
        if (t.type === 'listing_credit') {
            if (t.status === 'completed') totalEarned += amt
            else if (t.status === 'pending') pendingWallet += amt
        } else if (t.type === 'withdrawal') {
            withdrawalCount += 1
            if (t.status === 'completed') totalWithdrawn += amt
            else if (t.status === 'pending') pendingPayouts += amt
        }
    }

    const withdrawable = Math.max(0, totalEarned - totalWithdrawn - pendingPayouts)
    const totalListed = roomsList.length
    const verifiedCount = roomsList.filter((r) => r.status === 'Available').length
    const rejectedCount = roomsList.filter((r) => r.status === 'Rejected').length
    const pendingVerification = Math.max(0, totalListed - verifiedCount - rejectedCount)

    return {
        totalListed,
        pendingVerification,
        verifiedCount,
        rejectedCount,
        totalEarned,
        totalWithdrawn,
        pendingPayouts,
        withdrawable,
        pendingWallet,
        minWithdraw: computeMinWithdrawal(withdrawalCount),
    }
}
