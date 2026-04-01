// Clean HTML email template for contact form notifications
export function contactFormEmailHtml({
    firstName,
    lastName,
    email,
    subject,
    message,
}: {
    firstName: string
    lastName: string
    email: string
    subject: string
    message: string
}) {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Contact Message — Kanelijo</title>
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
              <p style="margin:4px 0 0;color:rgba(255,255,255,0.8);font-size:14px;">New Contact Form Message</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <h2 style="margin:0 0 20px;font-size:18px;font-weight:700;color:#111827;">📬 You received a message</h2>

              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px;">
                <tr>
                  <td style="padding:10px 14px;background:#f9fafb;border-radius:8px 8px 0 0;border:1px solid #e5e7eb;border-bottom:none;">
                    <p style="margin:0;font-size:12px;font-weight:600;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;">From</p>
                    <p style="margin:4px 0 0;font-size:15px;font-weight:700;color:#111827;">${firstName} ${lastName}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;background:#f9fafb;border:1px solid #e5e7eb;border-top:1px solid #e5e7eb;border-bottom:none;">
                    <p style="margin:0;font-size:12px;font-weight:600;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;">Email</p>
                    <p style="margin:4px 0 0;font-size:15px;color:#E83A30;font-weight:600;">${email}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;background:#f9fafb;border-radius:0 0 8px 8px;border:1px solid #e5e7eb;">
                    <p style="margin:0;font-size:12px;font-weight:600;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;">Subject</p>
                    <p style="margin:4px 0 0;font-size:15px;font-weight:700;color:#111827;">${subject}</p>
                  </td>
                </tr>
              </table>

              <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin-bottom:24px;">
                <p style="margin:0 0 8px;font-size:12px;font-weight:600;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;">Message</p>
                <p style="margin:0;font-size:15px;color:#374151;line-height:1.6;white-space:pre-wrap;">${message}</p>
              </div>

              <a href="mailto:${email}" style="display:inline-block;background:#E83A30;color:#ffffff;font-weight:700;font-size:14px;padding:12px 24px;border-radius:8px;text-decoration:none;">
                Reply to ${firstName}
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px;border-top:1px solid #f3f4f6;background:#f9fafb;">
              <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center;">
                This message was submitted via the Kanelijo contact form at kanelijo.com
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
