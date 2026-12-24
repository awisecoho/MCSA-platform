export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { cleanLabel, expiresAtFrom, EXPIRY_CHOICES } from '@/lib/client-links/rules'
import { createClientLink, listClientLinks } from '@/lib/client-links/repo'
import { adminErrorResponse } from './errors'

export async function GET() {
  try {
    await requireAdmin()
    return NextResponse.json({ links: await listClientLinks() })
  } catch (err) {
    return adminErrorResponse(err)
  }
}

export async function POST(req: Request) {
  try {
    const userId = await requireAdmin()
    const body = await req.json().catch(() => ({}))
    const label = cleanLabel(body?.label)
    if (!label) return NextResponse.json({ error: 'Enter the client name (up to 120 characters).' }, { status: 400 })
    const days = body?.days === null ? null : Number(body?.days)
    if (!EXPIRY_CHOICES.some(c => c.days === days)) {
      return NextResponse.json({ error: 'Pick how long the link works.' }, { status: 400 })
    }
    const link = await createClientLink(label, expiresAtFrom(days), userId)
    return NextResponse.json({ link }, { status: 201 })
  } catch (err) {
    return adminErrorResponse(err)
  }
}
