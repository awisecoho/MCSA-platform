export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { withLibrary, assertUuid } from '@/lib/library/http'
import { listVersions } from '@/lib/library/repo'

// GET /api/library/:id/versions — newest first, without bodies
export const GET = withLibrary<{ id: string }>('canView', async ({ params }) => {
  return NextResponse.json({ versions: await listVersions(assertUuid(params.id)) })
})
