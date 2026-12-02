export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import * as Sentry from '@sentry/nextjs'
import { withLibrary, logActivity, readJson, assertUuid, HttpError } from '@/lib/library/http'
import { updateItemSchema } from '@/lib/library/schemas'
import { getItem, updateItem, deleteItem } from '@/lib/library/repo'
import { storage } from '@/lib/storage'

type P = { id: string }

// GET /api/library/:id (id or slug)
export const GET = withLibrary<P>('canView', async ({ params }) => {
  const detail = await getItem(params.id)
  if (!detail) throw new HttpError('Item not found', 404)
  return NextResponse.json(detail)
})

// PATCH /api/library/:id — details; a body change creates a new version
export const PATCH = withLibrary<P>('canEdit', async ({ params, req, access }) => {
  const id = assertUuid(params.id)
  const input = updateItemSchema.parse(await readJson(req))
  const { item, newVersion } = await updateItem(id, input, access.userId)
  await logActivity(access.userId, 'library_item_updated', id, {
    new_version: newVersion, status: item.status,
    // Editing a published item is allowed but worth flagging in the log.
    edited_while_published: item.status === 'published',
  })
  return NextResponse.json({ item, newVersion })
})

// DELETE /api/library/:id — admin only; removes stored files too
export const DELETE = withLibrary<P>('canDelete', async ({ params, access }) => {
  const id = assertUuid(params.id)
  const keys = await deleteItem(id)
  const failed: string[] = []
  for (const key of keys) {
    try { await storage.remove(key) } catch (err) {
      failed.push(key)
      Sentry.captureException(err, { tags: { area: 'library', op: 'delete_file' }, extra: { key } })
    }
  }
  await logActivity(access.userId, 'library_item_deleted', id, { files_removed: keys.length - failed.length, files_failed: failed })
  return NextResponse.json({ ok: true, filesFailed: failed.length })
})
