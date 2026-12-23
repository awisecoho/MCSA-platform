import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'

/**
 * Returns an error response unless the signed-in user is an admin.
 * Use at the top of maintenance routes:
 *
 *   const denied = await adminOnly()
 *   if (denied) return denied
 */
export async function adminOnly(): Promise<NextResponse | null> {
  try {
    await requireAdmin()
    return null
  } catch (err) {
    const forbidden = err instanceof Error && err.message === 'Forbidden'
    return NextResponse.json(
      { error: forbidden ? 'Forbidden' : 'Unauthorized' },
      { status: forbidden ? 403 : 401 },
    )
  }
}
