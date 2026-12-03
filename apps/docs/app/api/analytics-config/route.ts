import { NextResponse } from 'next/server'

// Nextra prerenders every docs page, so the analytics keys the Helm chart
// supplies at runtime can never be baked into their HTML. The browser reads
// them from here instead. Both are public browser keys.
export const dynamic = 'force-dynamic'

export function GET() {
  return NextResponse.json(
    {
      clientId: process.env.OPENPANEL_CLIENT_ID ?? null,
      apiUrl: process.env.OPENPANEL_API_URL ?? null,
      scriptUrl: process.env.OPENPANEL_SCRIPT_URL ?? null,
      posthogKey: process.env.POSTHOG_KEY || null,
      posthogHost: process.env.POSTHOG_HOST || null,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
