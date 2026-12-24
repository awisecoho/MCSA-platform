export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { turnOffClientLink } from '@/lib/client-links/repo'
import { adminErrorResponse } from '../errors'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

type Ctx = { params: { id: string } }

/** Turns a link off. The row stays so the list keeps its history. */
export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    await requireAdmin()
    if (!UUID.test(params.id)) return NextResponse.json({ error: 'No such link.' }, { status: 404 })
    const found = await turnOffClientLink(params.id)
    if (!found) return NextResponse.json({ error: 'No such link.' }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return adminErrorResponse(err)
  }
}
