/**
 * Calls the real /api/library route handlers with a faked signed-in user,
 * against a migrated throwaway database (TEST_DATABASE_URL).
 * Checks permission enforcement and denial logging end to end.
 */
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest'
import { Pool } from 'pg'

const url = process.env.TEST_DATABASE_URL
const testPool = url ? new Pool({ connectionString: url }) : null

let current: { userId: string | null; role: string; staff: boolean } = { userId: null, role: 'public', staff: false }

vi.mock('@/lib/db', () => ({ pool: testPool, sql: vi.fn() }))
vi.mock('@clerk/nextjs/server', () => ({ auth: vi.fn(), currentUser: vi.fn(), clerkClient: vi.fn() }))
vi.mock('@/lib/auth', async (orig) => {
  const real = await orig<typeof import('@/lib/auth')>()
  return {
    ...real,
    getUserAccess: async () =>
      current.userId ? real.buildAccess(current.userId, current.role as never, current.staff) : real.buildAccess('x', 'public'),
  }
})

const as = (userId: string | null, role = 'member', staff = false) => { current = { userId, role, staff } }
const json = (body: unknown) => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

describe.skipIf(!url)('library routes (integration)', async () => {
  const list = await import('@/app/api/library/route')
  const one = await import('@/app/api/library/[id]/route')
  const status = await import('@/app/api/library/[id]/status/route')

  beforeAll(async () => {
    await testPool!.query('DELETE FROM mcsa_library_items')
    await testPool!.query(`DELETE FROM mcsa_activity_log WHERE event_type LIKE 'library_%'`)
  })
  afterAll(async () => { await testPool!.end() })

  it('enforces access and the workflow through the HTTP layer', async () => {
    // Signed out: 401
    as(null)
    const anon = await list.GET(new Request('http://t/api/library'), { params: {} })
    expect(anon.status).toBe(401)

    // Plain member without staff flag: 403 and logged
    as('user_member', 'member', false)
    const member = await list.GET(new Request('http://t/api/library'), { params: {} })
    expect(member.status).toBe(403)
    const denied = await testPool!.query(`SELECT * FROM mcsa_activity_log WHERE event_type = 'library_access_denied' AND clerk_id = 'user_member'`)
    expect(denied.rowCount).toBe(1)

    // Staff creates an item
    as('user_staff', 'member', true)
    const bad = await list.POST(new Request('http://t/api/library', json({ title: 'x' })), { params: {} })
    expect(bad.status).toBe(400)
    const created = await list.POST(new Request('http://t/api/library', json({
      title: 'Scene inspection checklist', item_type: 'checklist', category: 'liability-investigation', body_md: 'v1',
    })), { params: {} })
    expect(created.status).toBe(201)
    const { item } = await created.json()

    // Staff edits with a stale version → 409
    const ok = await one.PATCH(new Request(`http://t/api/library/${item.id}`, { ...json({ base_version: 1, body_md: 'v2' }), method: 'PATCH' }), { params: { id: item.id } })
    expect(ok.status).toBe(200)
    const stale = await one.PATCH(new Request(`http://t/api/library/${item.id}`, { ...json({ base_version: 1, body_md: 'v3' }), method: 'PATCH' }), { params: { id: item.id } })
    expect(stale.status).toBe(409)

    // Staff submits, but cannot publish or delete
    const submit = await status.POST(new Request('http://t', json({ action: 'submit' })), { params: { id: item.id } })
    expect(submit.status).toBe(200)
    const pubByStaff = await status.POST(new Request('http://t', json({ action: 'publish' })), { params: { id: item.id } })
    expect(pubByStaff.status).toBe(403)
    const delByStaff = await one.DELETE(new Request('http://t', { method: 'DELETE' }), { params: { id: item.id } })
    expect(delByStaff.status).toBe(403)

    // Admin sends back without a note → 400; with a note → draft
    as('user_admin', 'admin')
    expect((await status.POST(new Request('http://t', json({ action: 'send_back' })), { params: { id: item.id } })).status).toBe(400)
    expect((await status.POST(new Request('http://t', json({ action: 'send_back', note: 'Add skid marks' })), { params: { id: item.id } })).status).toBe(200)

    // Resubmit and publish
    as('user_staff', 'member', true)
    await status.POST(new Request('http://t', json({ action: 'submit' })), { params: { id: item.id } })
    as('user_admin', 'admin')
    // Entry rules: no Facts, Field tips, dated source or review date yet → 422
    const blocked = await status.POST(new Request('http://t', json({ action: 'publish' })), { params: { id: item.id } })
    expect(blocked.status).toBe(422)
    const complete = 'Last reviewed: 2026-12-23\n\n## Facts\nA fact.\n\n## Field tips\nA tip.\n\n## Sources\n- Maker page, https://example.com/x, checked 2026-12-23\n'
    expect((await one.PATCH(new Request(`http://t/api/library/${item.id}`, { ...json({ base_version: 2, body_md: complete }), method: 'PATCH' }), { params: { id: item.id } })).status).toBe(200)
    const pub = await status.POST(new Request('http://t', json({ action: 'publish' })), { params: { id: item.id } })
    expect((await pub.json()).item.status).toBe('published')

    // Bad id is a 400, not a crash
    expect((await one.GET(new Request('http://t'), { params: { id: 'nope' } })).status).toBe(404)
    expect((await one.PATCH(new Request('http://t', { ...json({ base_version: 1 }), method: 'PATCH' }), { params: { id: 'nope' } })).status).toBe(400)

    // Admin deletes
    expect((await one.DELETE(new Request('http://t', { method: 'DELETE' }), { params: { id: item.id } })).status).toBe(200)

    const events = await testPool!.query(`SELECT event_type FROM mcsa_activity_log WHERE resource_id = $1 ORDER BY created_at`, [item.id])
    expect(events.rows.map(r => r.event_type)).toEqual([
      'library_item_created', 'library_item_updated', 'library_submit', 'library_send_back',
      'library_submit', 'library_publish', 'library_item_deleted',
    ])
  })
})
