import { NextResponse } from 'next/server'
import { isMissingTable } from '@/lib/training/certificates'

/** Turns a thrown error into the response an admin route sends back. */
export function adminErrorResponse(err: unknown): NextResponse {
  const message = err instanceof Error ? err.message : ''
  if (message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (message === 'Forbidden') return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
  if (isMissingTable(err)) {
    return NextResponse.json({ error: 'The client links table has not been created yet.' }, { status: 503 })
  }
  return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 })
}
