// New listing notification email for Kanelijo team
export type ListingType = 'room' | 'property' | 'library' | 'shop'

const listingMeta: Record<ListingType, { icon: string; label: string; color: string }> = {
    room: { icon: '🏠', label: 'Room', color: '#E83A30' },
    property: { icon: '🏡', label: 'Property', color: '#FF9F0A' },
    library: { icon: '📚', label: 'Library', color: '#F0994E' },
    shop: { icon: '🛒', label: 'Shop', color: '#16a34a' },
}

export function newListingEmailHtml({
    type,
    title,
    ownerName,
    ownerEmail,
    listingId,
    location,
    price,
    adminReview = false,
}: {
    type: ListingType
    title: string
    ownerName: string
    ownerEmail: string
    listingId: string
    location?: string
    price?: string
    adminReview?: boolean
}) {
    const meta = listingMeta[type]
    const pluralPath = type === 'property' ? 'properties' : type === 'library' ? 'libraries' : `${type}s`
    const viewUrl = adminReview
        ? 'https://www.kanelijo.com/admin'
        : `https://www.kanelijo.com/${pluralPath}/${listingId}`
    const ctaLabel = adminReview ? 'Review & Approve in Admin Panel →' : 'View Listing →'

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New ${meta.label} Listed — Kanelijo</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:32px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:${meta.color};padding:24px 32px;">
              <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:800;">Kanelijo</h1>
              <p style="margin:4px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">
                ${meta.icon} New ${meta.label} Listing — Review Required
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <h2 style="margin:0 0 6px;font-size:20px;font-weight:800;color:#111827;">
                ${meta.icon} "${title}"
              </h2>
              <p style="margin:0 0 24px;font-size:14px;color:#6b7280;">
                A new ${meta.label.toLowerCase()} has just been listed on Kanelijo.
              </p>

              <!-- Details -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;margin-bottom:24px;">
                <tr>
                  <td style="padding:14px 16px;border-bottom:1px solid #e5e7eb;">
                    <p style="margin:0;font-size:12px;font-weight:600;color:#9ca3af;text-transform:uppercase;letter-spacing:0.5px;">Owner</p>
                    <p style="margin:4px 0 0;font-size:15px;font-weight:700;color:#111827;">${ownerName}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 16px;border-bottom:1px solid #e5e7eb;">
                    <p style="margin:0;font-size:12px;font-weight:600;color:#9ca3af;text-transform:uppercase;letter-spacing:0.5px;">Owner Email</p>
                    <p style="margin:4px 0 0;font-size:15px;color:${meta.color};font-weight:600;">${ownerEmail}</p>
                  </td>
                </tr>
                ${location ? `
                <tr>
                  <td style="padding:14px 16px;border-bottom:1px solid #e5e7eb;">
                    <p style="margin:0;font-size:12px;font-weight:600;color:#9ca3af;text-transform:uppercase;letter-spacing:0.5px;">Location</p>
                    <p style="margin:4px 0 0;font-size:15px;font-weight:700;color:#111827;">📍 ${location}</p>
                  </td>
                </tr>` : ''}
                ${price ? `
                <tr>
                  <td style="padding:14px 16px;">
                    <p style="margin:0;font-size:12px;font-weight:600;color:#9ca3af;text-transform:uppercase;letter-spacing:0.5px;">Price</p>
                    <p style="margin:4px 0 0;font-size:15px;font-weight:700;color:#111827;">₹${price}</p>
                  </td>
                </tr>` : ''}
              </table>

              <a href="${viewUrl}" style="display:block;text-align:center;background:${meta.color};color:#ffffff;font-weight:700;font-size:15px;padding:14px 24px;border-radius:8px;text-decoration:none;">
                ${ctaLabel}
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px;border-top:1px solid #f3f4f6;background:#f9fafb;">
              <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center;">
                Kanelijo Admin · <a href="https://kanelijo.com" style="color:#9ca3af;">kanelijo.com</a>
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
