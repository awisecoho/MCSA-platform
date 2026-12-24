export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { z } from 'zod'
import { withLibrary, logActivity, readJson, assertUuid, HttpError } from '@/lib/library/http'
import { publishComponent, unpublishComponent } from '@/lib/reference/unit-components-repo'
import { reviewDateToday } from '@/lib/reference/unit-facts'

const bodySchema = z.object({ action: z.enum(['publish', 'unpublish']) })

// POST /api/unit-components/:id  { action: 'publish' | 'unpublish' }  (admins only)
export const POST = withLibrary<{ id: string }>('canPublish', async ({ params, req, access }) => {
  const id = assertUuid(params.id)
  const { action } = bodySchema.parse(await readJson(req))
  const reviewed = reviewDateToday()
  const row = action === 'publish' ? await publishComponent(id, access.userId, reviewed) : await unpublishComponent(id)
  if (!row) throw new HttpError(action === 'publish' ? 'That row is not a draft any more.' : 'That row is not published.', 409)
  await logActivity(access.userId, `unit_component_${action}`, id, { slug: row.slug, reviewed_on: action === 'publish' ? reviewed : null })
  return NextResponse.json({ component: row })
})
