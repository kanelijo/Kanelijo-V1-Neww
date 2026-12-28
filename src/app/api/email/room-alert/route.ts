import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { resend, FROM_EMAIL } from '@/lib/resend'
import { isNewListingEmailsEnabled } from '@/lib/site-settings'

// Service role client since this runs from server action context
function getAdminClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
    return createClient(url, key)
}

export async function POST(req: NextRequest) {
    try {
        const { roomId, roomTitle, area, ownerId } = await req.json()

        if (!roomId || !roomTitle || !area) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
        }

        if (!(await isNewListingEmailsEnabled())) {
            return NextResponse.json({
                success: true,
                sent: 0,
                skipped: true,
                message: 'New listing alert emails are disabled in Admin Settings.',
            })
        }

        const supabase = getAdminClient()

        // Find all users who have this area as their preferred_area
        const { data: interestedUsers } = await supabase
            .from('profiles')
            .select('id, full_name')
            .eq('preferred_area', area)
            .is('email_unsubscribed', null)
            .neq('id', ownerId) // Don't notify the owner about their own listing

        if (!interestedUsers || interestedUsers.length === 0) {
            return NextResponse.json({ success: true, sent: 0, message: 'No interested users' })
        }

        // Get emails from auth
        const { data: { users: authUsers } } = await supabase.auth.admin.listUsers({ perPage: 1000 })
        const emailMap = new Map<string, string>()
        authUsers?.forEach(u => {
            if (u.email) emailMap.set(u.id, u.email)
        })

        let sentCount = 0
        const roomUrl = `https://kanelijo.com/rooms/${roomId}`

        // Send max 20 alerts per listing to avoid rate limits
        const recipients = interestedUsers.slice(0, 20)

        for (const user of recipients) {
            const email = emailMap.get(user.id)
            if (!email) continue

            const firstName = (user.full_name || 'Student').split(' ')[0]

            try {
                await resend.emails.send({
                    from: FROM_EMAIL,
                    to: [email],
                    subject: `🏠 New room in ${area} — "${roomTitle}" just listed on Kanelijo`,
                    html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;max-width:600px;width:100%;">
        <tr>
          <td style="height:4px;background:linear-gradient(90deg,#E83A30,#F0994E);font-size:0;line-height:0;">&nbsp;</td>
        </tr>
        <tr>
          <td style="padding:32px;">
            <p style="margin:0 0 4px;font-size:12px;font-weight:700;color:#E83A30;text-transform:uppercase;letter-spacing:1px;">New Room Alert</p>
            <h2 style="margin:0 0 6px;font-size:22px;font-weight:800;color:#111827;">Hey ${firstName}! 👋</h2>
            <p style="margin:0 0 24px;font-size:15px;color:#6b7280;line-height:1.6;">
              A new room was just listed in <strong style="color:#111827;">${area}</strong> — your preferred area in Sehore.
            </p>

            <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:20px;margin-bottom:24px;">
              <p style="margin:0 0 4px;font-size:18px;font-weight:700;color:#111827;">${roomTitle}</p>
              <p style="margin:0;font-size:14px;color:#6b7280;">📍 ${area}, Sehore</p>
            </div>

            <a href="${roomUrl}" style="display:block;text-align:center;background:#E83A30;color:#ffffff;font-weight:700;font-size:15px;padding:14px 24px;border-radius:8px;text-decoration:none;margin-bottom:16px;">
              View Room Details →
            </a>

            <p style="margin:16px 0 0;font-size:12px;color:#9ca3af;text-align:center;">
              You're receiving this because you set <strong>${area}</strong> as your preferred area.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 32px;border-top:1px solid #f3f4f6;background:#f9fafb;">
            <p style="margin:0;font-size:11px;color:#9ca3af;text-align:center;">
              © ${new Date().getFullYear()} Kanelijo · <a href="https://kanelijo.com" style="color:#9ca3af;">kanelijo.com</a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
                })
                sentCount++
            } catch (err) {
                console.error(`Area alert error for ${email}:`, err)
            }

            // Small delay to respect rate limits
            await new Promise(resolve => setTimeout(resolve, 200))
        }

        console.log(`📍 Area alert for "${roomTitle}" in ${area}: ${sentCount} emails sent`)

        return NextResponse.json({ success: true, sent: sentCount })
    } catch (err) {
        console.error('Room alert API error:', err)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
