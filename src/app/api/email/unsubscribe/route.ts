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
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Poppins', sans-serif;
      background: #f0f0f5;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .card {
      background: #fff;
      border-radius: 20px;
      padding: 48px 40px;
      max-width: 460px;
      width: 100%;
      text-align: center;
      box-shadow: 0 20px 60px rgba(0,0,0,0.08);
    }
    .accent { height: 5px; background: linear-gradient(90deg, #E83A30, #F0994E); border-radius: 20px 20px 0 0; margin: -48px -40px 32px; }
    .emoji { font-size: 48px; margin-bottom: 16px; }
    h1 { font-size: 22px; font-weight: 800; color: #111827; margin-bottom: 8px; }
    p { font-size: 14px; color: #6b7280; line-height: 1.6; }
    .home-link {
      display: inline-block;
      margin-top: 24px;
      background: linear-gradient(135deg, #E83A30, #F0994E);
      color: #fff;
      font-weight: 700;
      font-size: 14px;
      padding: 12px 32px;
      border-radius: 10px;
      text-decoration: none;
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
