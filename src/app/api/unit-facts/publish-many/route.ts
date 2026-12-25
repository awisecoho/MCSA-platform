export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { z } from 'zod'
import { withLibrary, logActivity, readJson, assertUuid } from '@/lib/library/http'
import { publishFactsByIds } from '@/lib/reference/unit-facts-repo'
import { reviewDateToday } from '@/lib/reference/unit-facts'

const bodySchema = z.object({
  ids: z.array(z.string()).min(1, 'Pick at least one fact').max(5000, 'Publish at most 5,000 at a time'),
  unitType: z.string().max(60).nullable().optional(),
})

// POST /api/unit-facts/publish-many  { ids: string[], unitType?: string | null }  (admins only)
// Publishes the listed drafts. Anything no longer a draft is skipped.
export const POST = withLibrary('canPublish', async ({ req, access }) => {
  const body = bodySchema.parse(await readJson(req))
  const ids = Array.from(new Set(body.ids.map(id => assertUuid(id))))
  const reviewed = reviewDateToday()
  const slugs = await publishFactsByIds(ids, access.userId, reviewed)
  await logActivity(access.userId, 'unit_fact_publish_many', null, {
    requested: ids.length, published: slugs.length, unit_type: body.unitType ?? 'all', reviewed_on: reviewed,
  })
  return NextResponse.json({ requested: ids.length, published: slugs.length })
})
