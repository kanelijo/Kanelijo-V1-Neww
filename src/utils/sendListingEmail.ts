import { resend, FROM_EMAIL } from '@/lib/resend'

export async function sendListingPublishedEmail(
    toEmail: string, 
    userFirstname: string,
    listingType: string,
    listingTitle: string,
    listingUrl: string
) {
    if (!process.env.RESEND_API_KEY) {
        console.warn("RESEND_API_KEY is missing. Skipping listing email to:", toEmail);
        return { data: null, error: null };
    }

    try {
        console.log(`\n\n🟢 [RESEND] Sending Listing Published Email to: ${toEmail}`);

        const { data, error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: [toEmail],
            subject: `Your ${listingType} is live on Kanelijo! 🚀`,
            html: listingPublishedHtml({ userFirstname, listingType, listingTitle, listingUrl }),
        });

        if (error) {
            console.error('🚨 [RESEND FAILED] Listing email error:', error);
            return { data: null, error };
        }

        console.log(`✅ [RESEND SUCCESS] Listing Email delivered to ${toEmail}. ID:`, data?.id);
        return { data, error: null };
    } catch (error) {
        console.error('Unexpected Resend Error:', error);
        return { data: null, error };
    }
}

function listingPublishedHtml({ userFirstname, listingType, listingTitle, listingUrl }: {
    userFirstname: string
    listingType: string
    listingTitle: string
    listingUrl: string
}) {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your ${listingType} is Live!</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800;900&display=swap');
  </style>
</head>
<body style="margin:0;padding:0;background:#f0f0f5;font-family:'Poppins',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f0f5;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:20px;overflow:hidden;max-width:600px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,0.08);">

          <!-- Brand Accent Stripe -->
          <tr>
            <td style="height:5px;background:linear-gradient(90deg,#E83A30,#F0994E);background-color:#E83A30;font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Logo Header -->
          <tr>
            <td style="padding:32px 32px 0;text-align:center;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <img src="https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png"
                         width="56" height="56" alt="K"
                         style="display:block;border-radius:14px;background:#ffffff;padding:2px;border:2px solid #f3f4f6;" />
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding-top:12px;">
                    <p style="margin:0;font-family:'Poppins',sans-serif;font-size:15px;font-weight:700;color:#111827;letter-spacing:1.5px;text-transform:uppercase;">KANELIJO</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding:20px 40px 0;">
              <table width="100%" cellpadding="0" cellspacing="0"><tr><td style="border-top:1px solid #f3f4f6;font-size:0;line-height:0;">&nbsp;</td></tr></table>
            </td>
          </tr>

          <!-- Hero Section -->
          <tr>
            <td style="padding:32px 40px 24px;text-align:center;">
              <p style="margin:0 0 8px;font-family:'Poppins',sans-serif;font-size:40px;line-height:1;">🎉</p>
              <h1 style="margin:0 0 8px;font-family:'Poppins',sans-serif;font-size:26px;font-weight:800;color:#111827;letter-spacing:-0.5px;line-height:1.2;">
                You're Live, ${userFirstname}!
              </h1>
              <p style="margin:0;font-family:'Poppins',sans-serif;font-size:15px;color:#6b7280;font-weight:400;line-height:1.5;">
                Your ${listingType.toLowerCase()} is now published and visible to everyone on Kanelijo.
              </p>
            </td>
          </tr>

          <!-- Listing Card -->
          <tr>
            <td style="padding:0 32px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#FFF5F5,#FFF8F0);background-color:#FFF5F5;border:1px solid #fde8e4;border-radius:16px;overflow:hidden;">
                <tr>
                  <td style="padding:24px 24px 20px;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td>
                          <p style="margin:0 0 4px;font-family:'Poppins',sans-serif;font-size:11px;font-weight:600;color:#E83A30;text-transform:uppercase;letter-spacing:1px;">
                            ${listingType} LISTING
                          </p>
                          <h2 style="margin:0;font-family:'Poppins',sans-serif;font-size:20px;font-weight:700;color:#111827;line-height:1.3;">
                            "${listingTitle}"
                          </h2>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding:0 24px 20px;">
                    <table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:10px;border:1px solid #f3e8e6;">
                      <tr>
                        <td style="padding:12px 16px;">
                          <p style="margin:0;font-family:'Poppins',sans-serif;font-size:13px;color:#6b7280;line-height:1.5;">
                            ✅ Published and ready for students to discover
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- What Happens Next -->
          <tr>
            <td style="padding:0 40px 8px;">
              <h3 style="margin:0 0 16px;font-family:'Poppins',sans-serif;font-size:14px;font-weight:700;color:#111827;text-transform:uppercase;letter-spacing:0.5px;">
                What happens next
              </h3>
            </td>
          </tr>

          <!-- Step 1 -->
          <tr>
            <td style="padding:0 40px 14px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td width="44" valign="top">
                    <table cellpadding="0" cellspacing="0"><tr>
                      <td style="width:36px;height:36px;background:#FFF5F5;border-radius:10px;text-align:center;line-height:36px;font-size:16px;">🔍</td>
                    </tr></table>
                  </td>
                  <td style="padding-left:12px;" valign="middle">
                    <p style="margin:0;font-family:'Poppins',sans-serif;font-size:14px;font-weight:600;color:#111827;">Students will discover you</p>
                    <p style="margin:2px 0 0;font-family:'Poppins',sans-serif;font-size:13px;color:#9ca3af;line-height:1.4;">Your listing appears on the browse page and in search results.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Step 2 -->
          <tr>
            <td style="padding:0 40px 14px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td width="44" valign="top">
                    <table cellpadding="0" cellspacing="0"><tr>
                      <td style="width:36px;height:36px;background:#FFF5F5;border-radius:10px;text-align:center;line-height:36px;font-size:16px;">📩</td>
                    </tr></table>
                  </td>
                  <td style="padding-left:12px;" valign="middle">
                    <p style="margin:0;font-family:'Poppins',sans-serif;font-size:14px;font-weight:600;color:#111827;">Get inquiry notifications</p>
                    <p style="margin:2px 0 0;font-family:'Poppins',sans-serif;font-size:13px;color:#9ca3af;line-height:1.4;">We'll email you when someone views your contact info.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Step 3 -->
          <tr>
            <td style="padding:0 40px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td width="44" valign="top">
                    <table cellpadding="0" cellspacing="0"><tr>
                      <td style="width:36px;height:36px;background:#FFF5F5;border-radius:10px;text-align:center;line-height:36px;font-size:16px;">⚙️</td>
                    </tr></table>
                  </td>
                  <td style="padding-left:12px;" valign="middle">
                    <p style="margin:0;font-family:'Poppins',sans-serif;font-size:14px;font-weight:600;color:#111827;">Manage from your Dashboard</p>
                    <p style="margin:2px 0 0;font-family:'Poppins',sans-serif;font-size:13px;color:#9ca3af;line-height:1.4;">Edit details, update photos, or mark as occupied anytime.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CTA Button -->
          <tr>
            <td style="padding:0 40px 36px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="${listingUrl}" style="display:inline-block;background:linear-gradient(135deg,#E83A30,#F0994E);background-color:#E83A30;color:#ffffff;font-family:'Poppins',sans-serif;font-size:15px;font-weight:700;text-decoration:none;padding:16px 48px;border-radius:12px;letter-spacing:0.3px;">
                      View Your Listing →
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding:0 40px;">
              <table width="100%" cellpadding="0" cellspacing="0"><tr><td style="border-top:1px solid #f3f4f6;font-size:0;line-height:0;">&nbsp;</td></tr></table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:28px 40px 20px;text-align:center;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <!-- Social Links -->
                    <p style="margin:0 0 16px;font-family:'Poppins',sans-serif;font-size:13px;color:#9ca3af;">
                      <a href="https://instagram.com/kanelijo" style="color:#9ca3af;text-decoration:none;margin:0 8px;">Instagram</a>
                      &middot;
                      <a href="https://youtube.com/@kanelijo" style="color:#9ca3af;text-decoration:none;margin:0 8px;">YouTube</a>
                      &middot;
                      <a href="https://wa.me/917389937186" style="color:#9ca3af;text-decoration:none;margin:0 8px;">WhatsApp</a>
                    </p>
                    <p style="margin:0 0 4px;font-family:'Poppins',sans-serif;font-size:12px;color:#d1d5db;">
                      Need help? Reply to this email or visit
                      <a href="https://kanelijo.com/contact" style="color:#E83A30;text-decoration:none;font-weight:600;">kanelijo.com/contact</a>
                    </p>
                    <p style="margin:0;font-family:'Poppins',sans-serif;font-size:11px;color:#d1d5db;">
                      © ${new Date().getFullYear()} Kanelijo · Sehore, Madhya Pradesh
                    </p>
                  </td>
                </tr>
              </table>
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
