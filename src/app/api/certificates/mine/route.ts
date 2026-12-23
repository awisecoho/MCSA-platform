export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { certificatesFor } from '@/lib/training/records'
import { isMissingTable } from '@/lib/training/certificates'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ certificates: [] })
  try {
    return NextResponse.json({ certificates: await certificatesFor(userId) })
  } catch (err) {
    if (isMissingTable(err)) return NextResponse.json({ certificates: [], notSetUp: true })
    throw err
  }
}
