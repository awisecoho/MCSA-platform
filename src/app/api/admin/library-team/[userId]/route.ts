export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { clerkClient } from '@clerk/nextjs/server'
import * as Sentry from '@sentry/nextjs'
import { requireAdmin } from '@/lib/auth'
import { logActivity, readJson, HttpError } from '@/lib/library/http'
import { staffToggleSchema } from '@/lib/library/schemas'

// PATCH /api/admin/library-team/:userId  { staff: boolean } — admin only
export async function PATCH(req: Request, { params }: { params: { userId: string } }) {
  let adminId: string
  try {
    adminId = await requireAdmin()
  } catch (err) {
    const msg = (err as Error).message
    if (msg === 'Unauthorized') return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
    await logActivity(null, 'library_access_denied', null, { path: `/api/admin/library-team/${params.userId}` })
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
  }

  try {
    if (!/^user_[A-Za-z0-9]+$/.test(params.userId)) throw new HttpError('Invalid user id', 400)
    const parsed = staffToggleSchema.safeParse(await readJson(req))
    if (!parsed.success) throw new HttpError('Send { "staff": true } or { "staff": false }', 400)
    const client = await clerkClient()
    await client.users.updateUserMetadata(params.userId, { publicMetadata: { staff: parsed.data.staff } })
    await logActivity(adminId, parsed.data.staff ? 'library_staff_granted' : 'library_staff_revoked', null, { user_id: params.userId })
    return NextResponse.json({ ok: true, staff: parsed.data.staff })
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status })
    Sentry.captureException(err, { tags: { area: 'library', op: 'staff_toggle' } })
    return NextResponse.json({ error: 'Could not update access' }, { status: 500 })
  }
}
