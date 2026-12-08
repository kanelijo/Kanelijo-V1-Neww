import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

function getAdminClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
    return createClient(url, key)
}

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url)
        const uid = searchParams.get('uid')

        if (!uid) {
            return new NextResponse(unsubscribePageHtml(false, 'Invalid unsubscribe link.'), {
                headers: { 'Content-Type': 'text/html' },
            })
        }

        const supabase = getAdminClient()

        // Set the email_unsubscribed flag on the user's profile
        const { error } = await supabase
            .from('profiles')
            .update({ email_unsubscribed: true })
            .eq('id', uid)

        if (error) {
            console.error('Unsubscribe error:', error)
            return new NextResponse(unsubscribePageHtml(false, 'Something went wrong. Please try again.'), {
                headers: { 'Content-Type': 'text/html' },
            })
        }

        return new NextResponse(unsubscribePageHtml(true), {
            headers: { 'Content-Type': 'text/html' },
        })
    } catch (err) {
        console.error('Unsubscribe error:', err)
        return new NextResponse(unsubscribePageHtml(false, 'Something went wrong.'), {
            headers: { 'Content-Type': 'text/html' },
        })
    }
}

function unsubscribePageHtml(success: boolean, errorMessage?: string) {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${success ? 'Unsubscribed' : 'Error'} — Kanelijo</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", sans-serif;
      background: #F5F5F7;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      -webkit-font-smoothing: antialiased;
    }
    .card {
      background: #FFFFFF;
      border-radius: 24px;
      border: 1px solid rgba(29, 29, 31, 0.08);
      padding: 48px 40px;
      max-width: 460px;
      width: 100%;
      text-align: center;
      box-shadow: 0 20px 50px -16px rgba(29, 29, 31, 0.12);
    }
    .accent { height: 5px; background: linear-gradient(135deg, #FF9F0A, #FFB340, #FF6B4A, #FF375F, #AF52DE); border-radius: 24px 24px 0 0; margin: -48px -40px 32px; }
    .emoji { font-size: 48px; margin-bottom: 16px; }
    h1 { font-size: 22px; font-weight: 600; letter-spacing: -0.02em; color: #1D1D1F; margin-bottom: 8px; }
    p { font-size: 14px; color: #86868B; line-height: 1.6; }
    .home-link {
      display: inline-block;
      margin-top: 24px;
      background: linear-gradient(135deg, #FF9F0A, #FF6B4A, #FF375F);
      color: #fff;
      font-weight: 600;
      font-size: 14px;
      padding: 12px 32px;
      border-radius: 9999px;
      text-decoration: none;
      box-shadow: 0 10px 28px -10px rgba(255, 107, 74, 0.65);
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="accent"></div>
    <div class="emoji">${success ? '✅' : '❌'}</div>
    <h1>${success ? 'You\'ve been unsubscribed' : 'Oops!'}</h1>
    <p>${success
        ? 'You will no longer receive weekly promotion emails from Kanelijo. You can always re-subscribe from your dashboard.'
        : errorMessage || 'Something went wrong.'
    }</p>
    <a href="https://kanelijo.com" class="home-link">Go to Kanelijo →</a>
  </div>
</body>
</html>
`
}
