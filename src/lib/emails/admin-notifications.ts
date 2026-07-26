import { resend, FROM_EMAIL, TEAM_EMAIL } from '@/lib/resend'

export async function sendAdminListingAlert({
    referrerName,
    roomTitle,
    roomId,
    price,
    location,
}: {
    referrerName: string
    roomTitle: string
    roomId: string
    price: number
    location: string
}) {
    if (!process.env.RESEND_API_KEY) {
        console.warn('⚠️ RESEND_API_KEY is not set. Mocking email alert.')
        return { data: null, error: null }
    }

    const reviewUrl = `https://kanelijo.com/rooms/${roomId}`

    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <title>New Referrer Submission Review</title>
    </head>
    <body style="margin:0;padding:0;background-color:#f4f4f5;font-family:sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
        <tr>
          <td align="center">
            <table width="600" style="background:#ffffff;border-radius:12px;border:1px solid #e5e7eb;overflow:hidden;">
              <tr>
                <td style="background:#E83A30;padding:24px;color:#ffffff;font-size:20px;font-weight:bold;">
                  🚨 New Referrer Room Submission
                </td>
              </tr>
              <tr>
                <td style="padding:32px;color:#1f2937;font-size:15px;line-height:1.6;">
                  <p>Hello Admin,</p>
                  <p>A referrer has just submitted a new room listing that needs your review and verification.</p>
                  
                  <table width="100%" style="background:#f9fafb;border-radius:8px;border:1px solid #e5e7eb;margin:24px 0;padding:16px;">
                    <tr>
                      <td style="padding:6px 0;font-weight:bold;width:120px;">Lister:</td>
                      <td>${referrerName}</td>
                    </tr>
                    <tr>
                      <td style="padding:6px 0;font-weight:bold;">Room Title:</td>
                      <td>${roomTitle}</td>
                    </tr>
                    <tr>
                      <td style="padding:6px 0;font-weight:bold;">Price:</td>
                      <td>₹${price}/mo</td>
                    </tr>
                    <tr>
                      <td style="padding:6px 0;font-weight:bold;">Location:</td>
                      <td>📍 ${location}</td>
                    </tr>
                  </table>

                  <p style="margin-bottom:24px;">Please review the submission, call the owner if necessary, and verify the listing so the referrer can receive their payout.</p>

                  <a href="${reviewUrl}" style="display:inline-block;background:#E83A30;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:bold;">
                    View & Verify Listing →
                  </a>
                </td>
              </tr>
              <tr>
                <td style="background:#f9fafb;padding:16px;text-align:center;font-size:12px;color:#9ca3af;border-top:1px solid #e5e7eb;">
                  Kanelijo Payout Alerts Manager
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
    `

    try {
        const { data, error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: [TEAM_EMAIL],
            subject: `[Admin Action] New Referrer Room Submission - ${referrerName}`,
            html: htmlContent,
        })
        return { data, error }
    } catch (err: any) {
        console.error('Failed to send admin email alert:', err)
        return { data: null, error: err }
    }
}

export async function sendAdminWithdrawalAlert({
    referrerName,
    amount,
    upiId,
    phonepeNumber,
}: {
    referrerName: string
    amount: number
    upiId: string
    phonepeNumber: string
}) {
    if (!process.env.RESEND_API_KEY) {
        console.warn('⚠️ RESEND_API_KEY is not set. Mocking email alert.')
        return { data: null, error: null }
    }

    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <title>Payout Withdrawal Request</title>
    </head>
    <body style="margin:0;padding:0;background-color:#f4f4f5;font-family:sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
        <tr>
          <td align="center">
            <table width="600" style="background:#ffffff;border-radius:12px;border:1px solid #e5e7eb;overflow:hidden;">
              <tr>
                <td style="background:#16a34a;padding:24px;color:#ffffff;font-size:20px;font-weight:bold;">
                  💰 New Withdrawal Request
                </td>
              </tr>
              <tr>
                <td style="padding:32px;color:#1f2937;font-size:15px;line-height:1.6;">
                  <p>Hello Admin,</p>
                  <p>A referrer has requested a payout withdrawal. Please transfer the funds manually via UPI/PhonePe and mark the transaction as completed.</p>
                  
                  <table width="100%" style="background:#f9fafb;border-radius:8px;border:1px solid #e5e7eb;margin:24px 0;padding:16px;">
                    <tr>
                      <td style="padding:6px 0;font-weight:bold;width:120px;">Referrer Name:</td>
                      <td>${referrerName}</td>
                    </tr>
                    <tr>
                      <td style="padding:6px 0;font-weight:bold;">Amount Requested:</td>
                      <td style="color:#16a34a;font-weight:bold;font-size:16px;">₹${amount}</td>
                    </tr>
                    <tr>
                      <td style="padding:6px 0;font-weight:bold;">UPI ID:</td>
                      <td style="font-weight:bold;color:#2563eb;">${upiId}</td>
                    </tr>
                    ${phonepeNumber ? `
                    <tr>
                      <td style="padding:6px 0;font-weight:bold;">PhonePe Number:</td>
                      <td>${phonepeNumber}</td>
                    </tr>` : ''}
                  </table>

                  <p style="color:#6b7280;font-size:13px;margin-bottom:24px;">Note: Payout is guaranteed and should be completed once you confirm their submitted rooms are verified.</p>

                  <a href="https://kanelijo.com/admin" style="display:inline-block;background:#16a34a;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:bold;">
                    Go to Admin Dashboard →
                  </a>
                </td>
              </tr>
              <tr>
                <td style="background:#f9fafb;padding:16px;text-align:center;font-size:12px;color:#9ca3af;border-top:1px solid #e5e7eb;">
                  Kanelijo Payout Alerts Manager
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
    `

    try {
        const { data, error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: [TEAM_EMAIL],
            subject: `[Admin Payout] Payout Request of ₹${amount} from ${referrerName}`,
            html: htmlContent,
        })
        return { data, error }
    } catch (err: any) {
        console.error('Failed to send admin withdrawal email alert:', err)
        return { data: null, error: err }
    }
}
