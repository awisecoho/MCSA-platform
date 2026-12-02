export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { withLibrary, logActivity, assertUuid } from '@/lib/library/http'
import { restoreVersion } from '@/lib/library/repo'

// POST /api/library/:id/versions/:versionId/restore — admin only
export const POST = withLibrary<{ id: string; versionId: string }>('canPublish', async ({ params, access }) => {
  const id = assertUuid(params.id)
  const versionId = assertUuid(params.versionId, 'version id')
  const versionNumber = await restoreVersion(id, versionId, access.userId)
  await logActivity(access.userId, 'library_version_restored', id, { from_version_id: versionId, new_version: versionNumber })
  return NextResponse.json({ versionNumber })
})
