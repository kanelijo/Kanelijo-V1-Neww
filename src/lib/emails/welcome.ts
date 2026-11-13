// Welcome email for new Kanelijo users
export function welcomeEmailHtml({
    fullName,
    role,
}: {
    fullName: string
    role: 'student' | 'owner' | string
}) {
    const isOwner = role === 'owner'

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to Kanelijo!</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:32px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#E83A30,#F0994E);padding:40px 32px;text-align:center;">
              <h1 style="margin:0 0 8px;color:#ffffff;font-size:32px;font-weight:900;letter-spacing:-1px;">Kanelijo</h1>
              <p style="margin:0;color:rgba(255,255,255,0.85);font-size:15px;">Rooms · Libraries · Essentials · Sehore</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 32px;">
              <h2 style="margin:0 0 8px;font-size:24px;font-weight:800;color:#111827;">
                Welcome, ${fullName}! 🎉
              </h2>
              <p style="margin:0 0 24px;font-size:15px;color:#6b7280;line-height:1.6;">
                Your Kanelijo account is all set. Here's what you can do next:
              </p>

              ${isOwner ? `
              <!-- Owner Actions -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                <tr>
                  <td style="padding:16px;background:#fff5f5;border-radius:10px;border:1px solid #fecaca;margin-bottom:12px;">
                    <p style="margin:0 0 4px;font-size:16px;font-weight:700;color:#111827;">🏠 List your first room</p>
                    <p style="margin:0;font-size:14px;color:#6b7280;">Get discovered by thousands of students across India. Listing is completely FREE!</p>
                  </td>
                </tr>
              </table>
              <a href="https://kanelijo.com/become-a-host" style="display:block;text-align:center;background:#E83A30;color:#ffffff;font-weight:700;font-size:15px;padding:14px 24px;border-radius:8px;text-decoration:none;margin-bottom:16px;">
                Start Listing →
              </a>
              ` : `
              <!-- Student Actions -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                <tr>
                  <td style="padding:16px;background:#fff5f5;border-radius:10px;border:1px solid #fecaca;">
                    <p style="margin:0 0 4px;font-size:16px;font-weight:700;color:#111827;">🔍 Find your perfect room</p>
                    <p style="margin:0;font-size:14px;color:#6b7280;">Browse verified rooms, libraries, and essentials near your college or city.</p>
                  </td>
                </tr>
              </table>
              <a href="https://kanelijo.com/rooms" style="display:block;text-align:center;background:#E83A30;color:#ffffff;font-weight:700;font-size:15px;padding:14px 24px;border-radius:8px;text-decoration:none;margin-bottom:16px;">
                Browse Rooms →
              </a>
              `}

              <p style="margin:24px 0 0;font-size:13px;color:#9ca3af;text-align:center;">
                Questions? Reply to this email or visit 
                <a href="https://kanelijo.com/contact" style="color:#E83A30;text-decoration:none;font-weight:600;">kanelijo.com/contact</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px;border-top:1px solid #f3f4f6;background:#f9fafb;">
              <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center;">
                © 2025 Kanelijo · Sehore, Madhya Pradesh · 
                <a href="https://kanelijo.com" style="color:#9ca3af;text-decoration:none;">kanelijo.com</a>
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
