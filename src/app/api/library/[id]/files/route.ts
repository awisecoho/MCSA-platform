export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { withLibrary, logActivity, assertUuid, HttpError } from '@/lib/library/http'
import { checkUpload, sanitizeFilename, storageKey, MAX_FILE_BYTES } from '@/lib/library/files'
import { addFile, getStatus } from '@/lib/library/repo'
import { storage } from '@/lib/storage'

// POST /api/library/:id/files — multipart form field "file"
export const POST = withLibrary<{ id: string }>('canEdit', async ({ params, req, access }) => {
  const id = assertUuid(params.id)
  const status = await getStatus(id)
  if (!status) throw new HttpError('Item not found', 404)
  if (status === 'archived') throw new HttpError('Archived items cannot be changed.', 409)

  const length = Number(req.headers.get('content-length') || 0)
  if (length > MAX_FILE_BYTES + 64 * 1024) throw new HttpError('Files can be at most 25 MB.', 413)

  const form = await req.formData().catch(() => null)
  const file = form?.get('file')
  if (!file || typeof file === 'string') throw new HttpError('Attach a file in the "file" field.', 400)

  const bytes = new Uint8Array(await file.arrayBuffer())
  const check = checkUpload(file.name, bytes)
  if (!check.ok) throw new HttpError(check.error, 400)

  const fileId = randomUUID()
  const filename = sanitizeFilename(file.name)
  const key = storageKey(id, fileId, filename)
  await storage.put(key, Buffer.from(bytes), check.mime)
  const saved = await addFile({
    id: fileId, item_id: id, storage_key: key, filename, mime_type: check.mime,
    size_bytes: bytes.length, uploaded_by: access.userId,
  })
  await logActivity(access.userId, 'library_file_uploaded', id, { file_id: fileId, filename, size: bytes.length })
  return NextResponse.json({ file: saved }, { status: 201 })
})
