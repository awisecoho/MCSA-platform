/**
 * Runs the library SQL against a real, migrated Postgres database.
 * Skipped unless TEST_DATABASE_URL is set, e.g.
 *   TEST_DATABASE_URL=postgres://postgres@localhost:5432/mcsa_test npm test
 * Use a throwaway database or Neon branch: the test deletes library rows.
 */
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest'
import { Pool } from 'pg'

const url = process.env.TEST_DATABASE_URL
const testPool = url ? new Pool({ connectionString: url }) : null

vi.mock('@/lib/db', () => ({ pool: testPool, sql: vi.fn() }))
vi.mock('@clerk/nextjs/server', () => ({ auth: vi.fn(), currentUser: vi.fn() }))

describe.skipIf(!url)('library repo (integration)', async () => {
  const repo = await import('../repo')

  beforeAll(async () => {
    await testPool!.query('DELETE FROM mcsa_library_items')
  })
  afterAll(async () => {
    await testPool!.end()
  })

  it('creates, versions, conflicts, moves through workflow, restores and deletes', async () => {
    const item = await repo.createItem({
      title: 'Photo standards', summary: 'Required angles', item_type: 'checklist',
      category: 'vehicle-damage-appraisal', jurisdiction: 'PA', tags: ['photos'],
      body_md: 'v1 body', change_note: null,
    }, 'user_staff')
    expect(item.slug).toBe('photo-standards')
    expect(item.status).toBe('draft')

    const dup = await repo.createItem({
      title: 'Photo Standards', summary: null, item_type: 'guide', category: 'reports-forms',
      jurisdiction: 'ALL', tags: [], body_md: '', change_note: null,
    }, 'user_staff')
    expect(dup.slug).toBe('photo-standards-2')

    const r1 = await repo.updateItem(item.id, { base_version: 1, body_md: 'v2 body', change_note: 'More angles' }, 'user_staff')
    expect(r1.newVersion).toBe(2)

    const r2 = await repo.updateItem(item.id, { base_version: 2, title: 'Photo standards (PA)' }, 'user_staff')
    expect(r2.newVersion).toBeNull()
    expect(r2.item.slug).toBe('photo-standards-pa')

    await expect(repo.updateItem(item.id, { base_version: 1, body_md: 'stale' }, 'user_other'))
      .rejects.toMatchObject({ status: 409 })

    const list = await repo.listItems({ q: 'angles', page: 1 })
    expect(list.items.map(i => i.id)).toContain(item.id)
    expect(list.items.find(i => i.id === item.id)?.version_number).toBe(2)
    expect((await repo.listItems({ jurisdiction: 'PA', page: 1 })).total).toBe(1)
    expect((await repo.listItems({ tag: 'photos', page: 1 })).total).toBe(1)

    await repo.setStatus(item.id, 'draft', 'in_review', null)
    expect((await repo.reviewQueue()).map(i => i.id)).toEqual([item.id])
    const back = await repo.setStatus(item.id, 'in_review', 'draft', 'Add VIN plate photo')
    expect(back.review_note).toBe('Add VIN plate photo')
    await repo.setStatus(item.id, 'draft', 'in_review', null)
    const pub = await repo.setStatus(item.id, 'in_review', 'published', null)
    expect(pub.published_at).not.toBeNull()
    await expect(repo.setStatus(item.id, 'in_review', 'published', null)).rejects.toMatchObject({ status: 409 })

    const versions = await repo.listVersions(item.id)
    expect(versions.map(v => v.version_number)).toEqual([2, 1])
    const restored = await repo.restoreVersion(item.id, versions[1].id, 'user_admin')
    expect(restored).toBe(3)
    const detail = await repo.getItem(item.id)
    expect(detail?.version?.body_md).toBe('v1 body')

    const file = await repo.addFile({
      id: '00000000-0000-4000-8000-000000000001', item_id: item.id, storage_key: `library/${item.id}/f/a.pdf`,
      filename: 'a.pdf', mime_type: 'application/pdf', size_bytes: 10, uploaded_by: 'user_staff',
    })
    expect(file.version_id).toBe(detail?.item.current_version_id)

    const keys = await repo.deleteItem(item.id)
    expect(keys).toEqual([`library/${item.id}/f/a.pdf`])
    expect(await repo.getItem(item.id)).toBeNull()
  })
})
