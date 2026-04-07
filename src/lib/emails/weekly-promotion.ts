// Weekly promotion digest email for Kanelijo users
// Sent every Sunday at 6 PM IST to all registered users

interface RoomDigestItem {
    id: string
    title: string
    room_type: string
    rent_monthly: number
    address: string
    images: string[]
}

interface LibraryDigestItem {
    id: string
    title: string
    address: string
}

interface ShopDigestItem {
    id: string
    title: string
    address: string
}

export function weeklyPromotionEmailHtml({
    userName,
    rooms,
    libraries,
    shops,
    unsubscribeUrl,
}: {
    userName: string
    rooms: RoomDigestItem[]
    libraries: LibraryDigestItem[]
    shops: ShopDigestItem[]
    unsubscribeUrl: string
}) {
    // Build room cards HTML
    const roomCardsHtml = rooms.length > 0 ? rooms.map(room => {
        const imageUrl = room.images?.[0] || 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'
        const viewUrl = `https://kanelijo.com/rooms/${room.id}`
        return `
        <tr>
          <td style="padding:0 0 16px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #f3f4f6;border-radius:14px;overflow:hidden;">
              <tr>
                <td style="width:120px;vertical-align:top;">
                  <img src="${imageUrl}" width="120" height="100" alt="${room.title}" style="display:block;object-fit:cover;width:120px;height:100px;" />
                </td>
                <td style="padding:14px 16px;vertical-align:top;">
                  <p style="margin:0 0 2px;font-family:'Poppins',sans-serif;font-size:10px;font-weight:600;color:#E83A30;text-transform:uppercase;letter-spacing:0.5px;">${room.room_type}</p>
                  <p style="margin:0 0 4px;font-family:'Poppins',sans-serif;font-size:14px;font-weight:700;color:#111827;line-height:1.3;">${room.title}</p>
                  <p style="margin:0 0 6px;font-family:'Poppins',sans-serif;font-size:12px;color:#9ca3af;">📍 ${room.address}</p>
                  <p style="margin:0;font-family:'Poppins',sans-serif;font-size:15px;font-weight:800;color:#111827;">₹${room.rent_monthly.toLocaleString('en-IN')}<span style="font-size:11px;font-weight:400;color:#9ca3af;">/month</span></p>
                </td>
              </tr>
              <tr>
                <td colspan="2" style="padding:0 12px 12px;">
                  <a href="${viewUrl}" style="display:block;text-align:center;background:#f9fafb;color:#E83A30;font-family:'Poppins',sans-serif;font-size:13px;font-weight:600;padding:10px;border-radius:8px;text-decoration:none;border:1px solid #f3f4f6;">
                    View Details →
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>`
    }).join('') : `
        <tr>
          <td style="padding:16px;background:#f9fafb;border-radius:12px;text-align:center;">
            <p style="margin:0;font-family:'Poppins',sans-serif;font-size:14px;color:#9ca3af;">No new rooms this week. Check back soon!</p>
          </td>
        </tr>`

    // Build libraries section
    const librariesHtml = libraries.length > 0 ? `
        <tr>
          <td style="padding:0 32px 24px;">
            <h3 style="margin:0 0 12px;font-family:'Poppins',sans-serif;font-size:14px;font-weight:700;color:#111827;">📚 New Libraries</h3>
            ${libraries.map(lib => `
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:8px;">
              <tr>
                <td style="padding:12px 16px;background:#f9fafb;border-radius:10px;border:1px solid #f3f4f6;">
                  <p style="margin:0;font-family:'Poppins',sans-serif;font-size:14px;font-weight:600;color:#111827;">${lib.title}</p>
                  <p style="margin:2px 0 0;font-family:'Poppins',sans-serif;font-size:12px;color:#9ca3af;">📍 ${lib.address}</p>
                </td>
                <td width="80" style="text-align:right;">
                  <a href="https://kanelijo.com/libraries/${lib.id}" style="font-family:'Poppins',sans-serif;font-size:12px;font-weight:600;color:#E83A30;text-decoration:none;">View →</a>
                </td>
              </tr>
            </table>`).join('')}
          </td>
        </tr>` : ''

    // Build shops section
    const shopsHtml = shops.length > 0 ? `
        <tr>
          <td style="padding:0 32px 24px;">
            <h3 style="margin:0 0 12px;font-family:'Poppins',sans-serif;font-size:14px;font-weight:700;color:#111827;">🛒 New Shops</h3>
            ${shops.map(shop => `
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:8px;">
              <tr>
                <td style="padding:12px 16px;background:#f9fafb;border-radius:10px;border:1px solid #f3f4f6;">
                  <p style="margin:0;font-family:'Poppins',sans-serif;font-size:14px;font-weight:600;color:#111827;">${shop.title}</p>
                  <p style="margin:2px 0 0;font-family:'Poppins',sans-serif;font-size:12px;color:#9ca3af;">📍 ${shop.address}</p>
                </td>
                <td width="80" style="text-align:right;">
                  <a href="https://kanelijo.com/shops/${shop.id}" style="font-family:'Poppins',sans-serif;font-size:12px;font-weight:600;color:#E83A30;text-decoration:none;">View →</a>
                </td>
              </tr>
            </table>`).join('')}
          </td>
        </tr>` : ''

    const totalNewListings = rooms.length + libraries.length + shops.length

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>This Week on Kanelijo</title>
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

          <!-- Logo + Brand -->
          <tr>
            <td style="padding:28px 32px 0;text-align:center;">
              <img src="https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png"
                   width="48" height="48" alt="K"
                   style="display:block;margin:0 auto;border-radius:12px;background:#ffffff;padding:2px;border:2px solid #f3f4f6;" />
              <p style="margin:10px 0 0;font-family:'Poppins',sans-serif;font-size:14px;font-weight:700;color:#111827;letter-spacing:1.5px;text-transform:uppercase;">KANELIJO</p>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding:16px 40px 0;">
              <table width="100%" cellpadding="0" cellspacing="0"><tr><td style="border-top:1px solid #f3f4f6;font-size:0;line-height:0;">&nbsp;</td></tr></table>
            </td>
          </tr>

          <!-- Hero -->
          <tr>
            <td style="padding:28px 32px 24px;text-align:center;">
              <h1 style="margin:0 0 6px;font-family:'Poppins',sans-serif;font-size:24px;font-weight:800;color:#111827;letter-spacing:-0.5px;line-height:1.2;">
                This Week on Kanelijo 📬
              </h1>
              <p style="margin:0;font-family:'Poppins',sans-serif;font-size:14px;color:#6b7280;font-weight:400;line-height:1.5;">
                Hey ${userName}! Here's what's new for you this week.
              </p>
              ${totalNewListings > 0 ? `
              <table cellpadding="0" cellspacing="0" style="margin:16px auto 0;">
                <tr>
                  <td style="background:#FFF5F5;border:1px solid #fde8e4;border-radius:20px;padding:6px 16px;">
                    <p style="margin:0;font-family:'Poppins',sans-serif;font-size:12px;font-weight:600;color:#E83A30;">
                      🆕 ${totalNewListings} new listing${totalNewListings > 1 ? 's' : ''} added
                    </p>
                  </td>
                </tr>
              </table>` : ''}
            </td>
          </tr>

          <!-- New Rooms Section -->
          <tr>
            <td style="padding:0 32px 8px;">
              <h3 style="margin:0 0 14px;font-family:'Poppins',sans-serif;font-size:14px;font-weight:700;color:#111827;text-transform:uppercase;letter-spacing:0.5px;">
                🏠 New Rooms This Week
              </h3>
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px 24px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                ${roomCardsHtml}
              </table>
            </td>
          </tr>

          <!-- Libraries Section -->
          ${librariesHtml}

          <!-- Shops Section -->
          ${shopsHtml}

          <!-- Main CTA -->
          <tr>
            <td style="padding:8px 32px 32px;text-align:center;">
              <a href="https://kanelijo.com/rooms" style="display:inline-block;background:linear-gradient(135deg,#E83A30,#F0994E);background-color:#E83A30;color:#ffffff;font-family:'Poppins',sans-serif;font-size:15px;font-weight:700;text-decoration:none;padding:16px 48px;border-radius:12px;letter-spacing:0.3px;">
                Browse All Rooms →
              </a>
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
            <td style="padding:24px 40px 16px;text-align:center;">
              <p style="margin:0 0 12px;font-family:'Poppins',sans-serif;font-size:13px;color:#9ca3af;">
                <a href="https://instagram.com/kanelijo" style="color:#9ca3af;text-decoration:none;">Instagram</a>
                &middot;
                <a href="https://youtube.com/@kanelijo" style="color:#9ca3af;text-decoration:none;">YouTube</a>
                &middot;
                <a href="https://wa.me/917389937186" style="color:#9ca3af;text-decoration:none;">WhatsApp</a>
              </p>
              <p style="margin:0 0 8px;font-family:'Poppins',sans-serif;font-size:11px;color:#d1d5db;">
                © ${new Date().getFullYear()} Kanelijo · Sehore, Madhya Pradesh
              </p>
              <p style="margin:0;font-family:'Poppins',sans-serif;font-size:11px;color:#d1d5db;">
                <a href="${unsubscribeUrl}" style="color:#d1d5db;text-decoration:underline;">Unsubscribe</a> from weekly updates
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
