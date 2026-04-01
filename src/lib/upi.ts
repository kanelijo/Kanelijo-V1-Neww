// UPI Payment Utilities
// Generates UPI intent links and QR data for direct payments

const UPI_ID = process.env.NEXT_PUBLIC_UPI_ID || '9302472984@upi'
const UPI_NAME = process.env.NEXT_PUBLIC_UPI_NAME || 'Kanelijo'

/**
 * Generate a UPI intent URL that opens UPI apps on mobile
 * @param amount Amount in INR
 * @param transactionNote Note visible in UPI app (include user reference)
 */
export function generateUPILink(amount: number, transactionNote: string): string {
    const params = new URLSearchParams({
        pa: UPI_ID,
        pn: UPI_NAME,
        am: amount.toString(),
        cu: 'INR',
        tn: transactionNote,
    })
    return `upi://pay?${params.toString()}`
}

/**
 * Validate a UPI Transaction Reference (UTR) number
 * UTR is typically 12 digits for UPI transactions
 */
export function validateUTR(utr: string): boolean {
    const cleaned = utr.replace(/\s/g, '')
    // UPI UTR: 12 digits, or alphanumeric up to 22 chars (some banks use longer refs)
    return /^[A-Za-z0-9]{12,22}$/.test(cleaned)
}

/**
 * Get the display UPI ID (for showing to user)
 */
export function getUPIId(): string {
    return UPI_ID
}
