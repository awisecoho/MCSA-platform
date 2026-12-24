export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { z } from 'zod'
import { withLibrary, logActivity, readJson, assertUuid } from '@/lib/library/http'
import { publishReviewed } from '@/lib/library/repo'
import { todayInNewYork } from '@/lib/library/entry-rules'

const schema = z.object({ base_version: z.number().int().min(1) })

// POST /api/library/:id/publish-reviewed  { base_version }
// Admin only. Dates the "Last reviewed:" line today, takes off the note to
// the reviewer, saves that as a new version and publishes the entry.
export const POST = withLibrary<{ id: string }>('canPublish', async ({ params, req, access }) => {
  const id = assertUuid(params.id)
  const { base_version } = schema.parse(await readJson(req))
  const date = todayInNewYork()
  const { item, versionNumber, from } = await publishReviewed(id, access.userId, date, base_version)
  await logActivity(access.userId, 'library_publish_reviewed', id, { from, to: 'published', reviewed: date, version: versionNumber })
  return NextResponse.json({ item, version: versionNumber, reviewed: date })
})
