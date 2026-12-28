import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { resend, FROM_EMAIL } from '@/lib/resend'
import { isNewListingEmailsEnabled } from '@/lib/site-settings'

function getAdminClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
    return createClient(url, key)
}

export async function POST(req: NextRequest) {
    try {
        const { listingId, listingTitle, listingType, location, ownerId } = await req.json()

        if (!listingId || !listingTitle || !listingType) {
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

        // Find all users who haven't unsubscribed
        const { data: interestedUsers, error: usersError } = await supabase
            .from('profiles')
            .select('id, full_name, email_unsubscribed')
            .eq('role', 'student') // Only notify students/end-users, not owners
            .neq('id', ownerId)

        if (usersError) {
            console.error('Error fetching users for instant alert:', usersError)
        }

        const subscribedUsers = interestedUsers ? interestedUsers.filter(u => u.email_unsubscribed !== true) : []

        if (subscribedUsers.length === 0) {
            return NextResponse.json({ success: true, sent: 0, message: 'No interested users' })
        }

        // Get emails from auth
        const { data: { users: authUsers } } = await supabase.auth.admin.listUsers({ perPage: 1000 })
        const emailMap = new Map<string, string>()
        authUsers?.forEach(u => {
            if (u.email) emailMap.set(u.id, u.email)
        })

        let sentCount = 0
        const listingUrl = `https://kanelijo.com/${listingType === 'property' ? 'properties' : 'rooms'}/${listingId}`
        
        // Define human-readable type
        const displayType = listingType.charAt(0).toUpperCase() + listingType.slice(1)
        const locationText = location ? ` in ${location}` : ''

        // Send max 50 alerts per listing to avoid rate limits (we can batch this in future)
        const recipients = subscribedUsers.slice(0, 50)

        for (const user of recipients) {
            const email = emailMap.get(user.id)
            if (!email) continue

            const firstName = (user.full_name || 'there').split(' ')[0]
            const unsubscribeUrl = `https://kanelijo.com/api/email/unsubscribe?uid=${user.id}`

            try {
                await resend.emails.send({
                    from: FROM_EMAIL,
                    to: [email],
                    subject: `🏠 New ${displayType} Alert: "${listingTitle}" just listed on Kanelijo`,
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
            <p style="margin:0 0 4px;font-size:12px;font-weight:700;color:#E83A30;text-transform:uppercase;letter-spacing:1px;">New Listing Alert</p>
            <h2 style="margin:0 0 6px;font-size:22px;font-weight:800;color:#111827;">Hey ${firstName}! 👋</h2>
            <p style="margin:0 0 24px;font-size:15px;color:#6b7280;line-height:1.6;">
              A new <strong>${displayType}</strong> was just listed${locationText} on Kanelijo. Check it out before it's gone!
            </p>

            <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:20px;margin-bottom:24px;">
              <p style="margin:0 0 4px;font-size:18px;font-weight:700;color:#111827;">${listingTitle}</p>
              ${location ? `<p style="margin:0;font-size:14px;color:#6b7280;">📍 ${location}</p>` : ''}
            </div>

            <a href="${listingUrl}" style="display:block;text-align:center;background:#E83A30;color:#ffffff;font-weight:700;font-size:15px;padding:14px 24px;border-radius:8px;text-decoration:none;margin-bottom:16px;">
              View ${displayType} Details →
            </a>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 32px;border-top:1px solid #f3f4f6;background:#f9fafb;">
            <p style="margin:0 0 8px;font-size:11px;color:#9ca3af;text-align:center;">
              You are receiving this alert because you are subscribed to new listings.
            </p>
            <p style="margin:0;font-size:11px;color:#9ca3af;text-align:center;">
              <a href="${unsubscribeUrl}" style="color:#6b7280;text-decoration:underline;">Unsubscribe from these alerts</a>
            </p>
            <p style="margin:8px 0 0;font-size:11px;color:#9ca3af;text-align:center;">
              © ${new Date().getFullYear()} Kanelijo · kanelijo.com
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
                console.error(`Instant alert error for ${email}:`, err)
            }

            // Small delay to respect rate limits
            await new Promise(resolve => setTimeout(resolve, 200))
        }

        console.log(`📍 Instant alert for "${listingTitle}": ${sentCount} emails sent`)

        return NextResponse.json({ success: true, sent: sentCount })
    } catch (err) {
        console.error('Instant alert API error:', err)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
