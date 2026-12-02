export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { withLibrary, logActivity, readJson } from '@/lib/library/http'
import { listQuerySchema, createItemSchema } from '@/lib/library/schemas'
import { listItems, createItem, PAGE_SIZE } from '@/lib/library/repo'

// GET /api/library?q=&type=&category=&status=&jurisdiction=&tag=&page=
export const GET = withLibrary('canView', async ({ req }) => {
  const params = Object.fromEntries(new URL(req.url).searchParams)
  const filters = listQuerySchema.parse(params)
  const { items, total } = await listItems(filters)
  return NextResponse.json({ items, total, page: filters.page, pageSize: PAGE_SIZE })
})

// POST /api/library — create item + version 1
export const POST = withLibrary('canEdit', async ({ req, access }) => {
  const input = createItemSchema.parse(await readJson(req))
  const item = await createItem(input, access.userId)
  await logActivity(access.userId, 'library_item_created', item.id, { title: item.title })
  return NextResponse.json({ item }, { status: 201 })
})
