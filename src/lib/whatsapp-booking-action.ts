export type BookingAction = 'approved' | 'rejected'

export interface ParsedBookingAction {
    action: BookingAction
    bookingId: string
}

export function normalizeIndianPhone(phone?: string | null): string {
    if (!phone) return ''
    const digits = String(phone).replace(/\D/g, '')
    if (digits.length > 10 && digits.startsWith('91')) {
        return digits.slice(-10)
    }
    return digits.slice(-10)
}

/**
 * Parses WhatsApp interactive button payload IDs such as:
 * - "approve_booking_<id>"
 * - "reject_booking_<id>"
 * - "approve_<id>"
 * - "reject_<id>"
 */
export function parseBookingButtonPayload(payloadId?: string | null): ParsedBookingAction | null {
    if (!payloadId || typeof payloadId !== 'string') return null
    const trimmed = payloadId.trim()

    const match = trimmed.match(/^(approve|reject)_(?:booking_)?([A-Za-z0-9-]+)$/)
    if (!match) return null

    return {
        action: match[1] === 'approve' ? 'approved' : 'rejected',
        bookingId: match[2],
    }
}

export type BookingTransitionResult =
    | { allowed: true; idempotent: false; nextStatus: BookingAction }
    | { allowed: true; idempotent: true; nextStatus: BookingAction }
    | { allowed: false; reason: 'invalid_state'; currentStatus: string }

/**
 * Enforces idempotent booking status transitions from WhatsApp actions.
 */
export function resolveBookingTransition(
    currentStatus: string | null | undefined,
    requestedAction: BookingAction
): BookingTransitionResult {
    const normalized = (currentStatus || 'pending').toLowerCase()

    if (normalized === requestedAction) {
        return { allowed: true, idempotent: true, nextStatus: requestedAction }
    }

    if (normalized === 'pending') {
        return { allowed: true, idempotent: false, nextStatus: requestedAction }
    }

    return { allowed: false, reason: 'invalid_state', currentStatus: normalized }
}
