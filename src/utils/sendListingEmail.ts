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
</head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:32px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:#E83A30;padding:40px 20px;text-align:center;">
              <img src="https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png"
                   width="60" height="60" alt="Kanelijo"
                   style="margin:0 auto 16px;border-radius:14px;background:#fff;padding:4px;" />
              <h1 style="margin:0;font-size:28px;font-weight:900;color:#ffffff;letter-spacing:-0.5px;">
                It's Live, ${userFirstname}! 🌟
              </h1>
              <p style="margin:8px 0 0;font-size:16px;color:rgba(255,255,255,0.85);font-weight:500;">
                Your ${listingType} has hit the spotlight.
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px 28px;">
              <p style="font-size:16px;line-height:1.6;color:#4B5563;margin:0 0 20px;">
                Congratulations! Your <strong>${listingType}</strong> listing titled 
                <span style="color:#E83A30;font-weight:bold;">"${listingTitle}"</span> 
                has been successfully published to Kanelijo.
              </p>
              
              <p style="font-size:16px;line-height:1.6;color:#4B5563;margin:0 0 28px;">
                Students and professionals in Sehore can now discover your property, view your details, and reach out to you directly. Get ready for the traffic!
              </p>

              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="${listingUrl}" style="display:inline-block;background:#111827;color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none;padding:14px 36px;border-radius:999px;">
                      See Your Listing 🚀
                    </a>
                  </td>
                </tr>
              </table>

              <hr style="border:none;border-top:1px solid #e5e7eb;margin:32px 0 24px;" />

              <p style="font-size:13px;line-height:1.5;color:#9ca3af;text-align:center;margin:0;">
                Need to make a quick edit? You can update your listing details anytime from your Kanelijo Dashboard.<br /><br />
                © 2026 Kanelijo, Sehore, MP.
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
