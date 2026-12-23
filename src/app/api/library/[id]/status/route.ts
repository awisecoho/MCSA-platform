export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { withLibrary, logActivity, readJson, assertUuid, HttpError } from '@/lib/library/http'
import { statusChangeSchema } from '@/lib/library/schemas'
import { transition } from '@/lib/library/workflow'
import { getStatus, setStatus, getCurrentBody } from '@/lib/library/repo'
import { checkEntryRules, publishBlockedMessage } from '@/lib/library/entry-rules'

// POST /api/library/:id/status  { action, note? }
// Permission per action is enforced by transition(); canView gets the caller in.
export const POST = withLibrary<{ id: string }>('canView', async ({ params, req, access }) => {
  const id = assertUuid(params.id)
  const { action, note } = statusChangeSchema.parse(await readJson(req))
  const current = await getStatus(id)
  if (!current) throw new HttpError('Item not found', 404)
  const next = transition(current, action, access.library, note)
  if (next === 'published') {
    const rules = checkEntryRules(await getCurrentBody(id))
    if (!rules.ok) throw new HttpError(publishBlockedMessage(rules), 422)
  }
  const item = await setStatus(id, current, next, note ?? null)
  await logActivity(access.userId, `library_${action}`, id, { from: current, to: next, note: note ?? null })
  return NextResponse.json({ item })
})
