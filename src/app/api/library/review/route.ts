export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { withLibrary } from '@/lib/library/http'
import { reviewQueue } from '@/lib/library/repo'

// GET /api/library/review — items waiting for review, oldest first
export const GET = withLibrary('canView', async () => {
  return NextResponse.json({ items: await reviewQueue() })
})
