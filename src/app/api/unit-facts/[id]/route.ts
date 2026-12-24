export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { z } from 'zod'
import { withLibrary, logActivity, readJson, assertUuid, HttpError } from '@/lib/library/http'
import { publishFact, unpublishFact } from '@/lib/reference/unit-facts-repo'
import { reviewDateToday } from '@/lib/reference/unit-facts'

const bodySchema = z.object({ action: z.enum(['publish', 'unpublish']) })

// POST /api/unit-facts/:id  { action: 'publish' | 'unpublish' }  (admins only)
export const POST = withLibrary<{ id: string }>('canPublish', async ({ params, req, access }) => {
  const id = assertUuid(params.id)
  const { action } = bodySchema.parse(await readJson(req))
  const reviewed = reviewDateToday()
  const row = action === 'publish' ? await publishFact(id, access.userId, reviewed) : await unpublishFact(id)
  if (!row) throw new HttpError(action === 'publish' ? 'That fact is not a draft any more.' : 'That fact is not published.', 409)
  await logActivity(access.userId, `unit_fact_${action}`, id, { slug: row.slug, reviewed_on: action === 'publish' ? reviewed : null })
  return NextResponse.json({ fact: row })
})
