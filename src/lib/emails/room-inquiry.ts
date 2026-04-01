// Room inquiry notification email for the room owner
export function roomInquiryEmailHtml({
    ownerName,
    studentName,
    studentEmail,
    roomTitle,
    roomId,
}: {
    ownerName: string
    studentName: string
    studentEmail: string
    roomTitle: string
    roomId: string
}) {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Room Inquiry — Kanelijo</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:32px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:#E83A30;padding:24px 32px;">
              <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:800;letter-spacing:-0.5px;">Kanelijo</h1>
              <p style="margin:4px 0 0;color:rgba(255,255,255,0.8);font-size:14px;">Someone is interested in your room! 🎉</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <h2 style="margin:0 0 6px;font-size:20px;font-weight:800;color:#111827;">
                Hi ${ownerName},
              </h2>
              <p style="margin:0 0 24px;font-size:15px;color:#6b7280;line-height:1.6;">
                A student just viewed your contact info for <strong style="color:#111827;">${roomTitle}</strong> on Kanelijo.
              </p>

              <!-- Student Info Card -->
              <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:20px;margin-bottom:24px;">
                <p style="margin:0 0 12px;font-size:12px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;">Student Details</p>
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding-bottom:8px;">
                      <p style="margin:0;font-size:14px;color:#6b7280;">Name</p>
                      <p style="margin:2px 0 0;font-size:16px;font-weight:700;color:#111827;">${studentName}</p>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <p style="margin:0;font-size:14px;color:#6b7280;">Email</p>
                      <p style="margin:2px 0 0;font-size:16px;font-weight:600;color:#E83A30;">${studentEmail}</p>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- CTA -->
              <a href="https://kanelijo.com/rooms/${roomId}" style="display:block;text-align:center;background:#E83A30;color:#ffffff;font-weight:700;font-size:15px;padding:14px 24px;border-radius:8px;text-decoration:none;margin-bottom:12px;">
                View Your Listing →
              </a>
              <a href="mailto:${studentEmail}" style="display:block;text-align:center;background:#f9fafb;color:#374151;font-weight:600;font-size:14px;padding:12px 24px;border-radius:8px;text-decoration:none;border:1px solid #e5e7eb;">
                Reply to Student
              </a>

              <p style="margin:20px 0 0;font-size:13px;color:#9ca3af;text-align:center;">
                You're receiving this because you have an active listing on Kanelijo.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px;border-top:1px solid #f3f4f6;background:#f9fafb;">
              <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center;">
                © 2025 Kanelijo · <a href="https://kanelijo.com" style="color:#9ca3af;">kanelijo.com</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}
