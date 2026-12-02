export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { withLibrary, logActivity, assertUuid, HttpError } from '@/lib/library/http'
import { getFile } from '@/lib/library/repo'
import { storage } from '@/lib/storage'

// GET /api/library/files/:fileId — redirects to a 5-minute signed URL
export const GET = withLibrary<{ fileId: string }>('canView', async ({ params, access }) => {
  const file = await getFile(assertUuid(params.fileId, 'file id'))
  if (!file) throw new HttpError('File not found', 404)
  const url = await storage.signedDownloadUrl(file.storage_key, file.filename, 300)
  await logActivity(access.userId, 'library_file_downloaded', file.item_id, { file_id: file.id })
  return NextResponse.redirect(url, 302)
})
