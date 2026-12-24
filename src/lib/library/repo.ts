/**
 * Content Library data access. All SQL lives here, parameterized ($N),
 * with multi-step writes in transactions.
 */
import type { PoolClient } from 'pg'
import { pool } from '@/lib/db'
import type {
  ItemStatus, LibraryFile, LibraryItem, LibraryItemDetail, LibraryItemSummary, LibraryVersion,
} from '@/types/library'
import type { CreateItemInput, UpdateItemInput } from './schemas'
import { slugify, uniqueSlug } from './slug'
import { HttpError } from './http'
import { checkEntryRules, publishBlockedMessage, stampReviewed } from './entry-rules'

export const PAGE_SIZE = 25

async function tx<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect()
  try {
    await c.query('BEGIN')
    const out = await fn(c)
    await c.query('COMMIT')
    return out
  } catch (err) {
    await c.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    c.release()
  }
}

async function freeSlug(c: PoolClient, title: string, exceptId?: string): Promise<string> {
  const base = slugify(title)
  const { rows } = await c.query<{ slug: string }>(
    `SELECT slug FROM mcsa_library_items WHERE (slug = $1 OR slug LIKE $1 || '-%') AND ($2::uuid IS NULL OR id <> $2)`,
    [base, exceptId ?? null],
  )
  return uniqueSlug(base, rows.map(r => r.slug))
}

export interface ListFilters {
  q?: string; type?: string; category?: string; status?: string; jurisdiction?: string; tag?: string; page: number
}

export async function listItems(f: ListFilters): Promise<{ items: LibraryItemSummary[]; total: number }> {
  const where: string[] = []
  const params: unknown[] = []
  const add = (sql: string, v: unknown) => { params.push(v); where.push(sql.replace('?', `$${params.length}`)) }

  if (f.q) {
    params.push(f.q)
    const n = params.length
    where.push(`(i.search @@ websearch_to_tsquery('english', $${n}) OR i.title ILIKE '%' || $${n}::text || '%')`)
  }
  if (f.type) add('i.item_type = ?', f.type)
  if (f.category) add('i.category = ?', f.category)
  if (f.status) add('i.status = ?', f.status)
  else where.push(`i.status <> 'archived'`)
  if (f.jurisdiction) add('i.jurisdiction = ?', f.jurisdiction)
  if (f.tag) add('? = ANY(i.tags)', f.tag)

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : ''
  params.push(PAGE_SIZE, (f.page - 1) * PAGE_SIZE)
  const { rows } = await pool.query<LibraryItemSummary & { total: string }>(
    `SELECT i.*, v.version_number,
            (SELECT count(*)::int FROM mcsa_library_files fl WHERE fl.item_id = i.id) AS file_count,
            count(*) OVER () AS total
       FROM mcsa_library_items i
       LEFT JOIN mcsa_library_versions v ON v.id = i.current_version_id
       ${whereSql}
      ORDER BY i.updated_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  )
  const total = rows[0] ? Number(rows[0].total) : 0
  return { items: rows.map(({ total: _t, ...r }) => r as LibraryItemSummary), total }
}

export async function reviewQueue(): Promise<LibraryItemSummary[]> {
  const { rows } = await pool.query<LibraryItemSummary>(
    `SELECT i.*, v.version_number,
            (SELECT count(*)::int FROM mcsa_library_files fl WHERE fl.item_id = i.id) AS file_count
       FROM mcsa_library_items i
       LEFT JOIN mcsa_library_versions v ON v.id = i.current_version_id
      WHERE i.status = 'in_review'
      ORDER BY i.submitted_at ASC NULLS LAST`,
  )
  return rows
}

/** Drafts with their current text, oldest change first, for the review page. */
export async function listDrafts(): Promise<(LibraryItemSummary & { body_md: string })[]> {
  const { rows } = await pool.query<LibraryItemSummary & { body_md: string | null }>(
    `SELECT i.*, v.version_number, v.body_md,
            (SELECT count(*)::int FROM mcsa_library_files fl WHERE fl.item_id = i.id) AS file_count
       FROM mcsa_library_items i
       LEFT JOIN mcsa_library_versions v ON v.id = i.current_version_id
      WHERE i.status = 'draft'
      ORDER BY i.category ASC, i.title ASC`,
  )
  return rows.map(r => ({ ...r, body_md: r.body_md ?? '' }))
}

/**
 * Andy's one-step review: saves a new version with the reviewer note taken
 * off and "Last reviewed:" set to `isoDate`, then publishes the entry.
 * Works from draft or in review. Throws 422 if the reviewed text still
 * breaks an entry rule, and 409 if the entry changed since `baseVersion`.
 */
export async function publishReviewed(
  id: string, userId: string, isoDate: string, baseVersion: number,
): Promise<{ item: LibraryItem; versionNumber: number; from: ItemStatus }> {
  return tx(async c => {
    const { rows } = await c.query<LibraryItem & { version_number: number | null; body_md: string | null }>(
      `SELECT i.*, v.version_number, v.body_md
         FROM mcsa_library_items i LEFT JOIN mcsa_library_versions v ON v.id = i.current_version_id
        WHERE i.id = $1 FOR UPDATE OF i`, [id],
    )
    const cur = rows[0]
    if (!cur) throw new HttpError('Item not found', 404)
    if (cur.status !== 'draft' && cur.status !== 'in_review') {
      throw new HttpError(`Only a draft or an entry in review can be published this way. This one is ${cur.status.replace('_', ' ')}.`, 409)
    }
    if (cur.version_number !== baseVersion) {
      throw new HttpError('This entry changed since you opened the page. Reload and read it again before publishing.', 409)
    }

    const body = stampReviewed(cur.body_md ?? '', isoDate)
    const rules = checkEntryRules(body)
    if (!rules.ok) throw new HttpError(publishBlockedMessage(rules), 422)

    let versionId = cur.current_version_id
    let versionNumber = cur.version_number ?? 0
    if (body !== cur.body_md) {
      versionNumber += 1
      const v = await c.query<{ id: string }>(
        `INSERT INTO mcsa_library_versions (item_id, version_number, body_md, change_note, created_by)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [id, versionNumber, body, `Reviewed on ${isoDate} and published`, userId],
      )
      versionId = v.rows[0].id
    }

    const { rows: updated } = await c.query<LibraryItem>(
      `UPDATE mcsa_library_items SET
         current_version_id = $2,
         status = 'published',
         review_note = NULL,
         submitted_at = COALESCE(submitted_at, now()),
         published_at = now(),
         updated_at = now()
       WHERE id = $1 RETURNING *`,
      [id, versionId],
    )
    return { item: updated[0], versionNumber, from: cur.status }
  })
}

export async function getItem(idOrSlug: string): Promise<LibraryItemDetail | null> {
  const isUuid = /^[0-9a-f-]{36}$/i.test(idOrSlug)
  const { rows } = await pool.query<LibraryItem>(
    `SELECT * FROM mcsa_library_items WHERE ${isUuid ? 'id = $1' : 'slug = $1'}`, [idOrSlug],
  )
  const item = rows[0]
  if (!item) return null
  const [version, files] = await Promise.all([
    item.current_version_id
      ? pool.query<LibraryVersion>(`SELECT * FROM mcsa_library_versions WHERE id = $1`, [item.current_version_id])
      : Promise.resolve({ rows: [] as LibraryVersion[] }),
    pool.query<LibraryFile>(`SELECT * FROM mcsa_library_files WHERE item_id = $1 ORDER BY created_at DESC`, [item.id]),
  ])
  return { item, version: version.rows[0] ?? null, files: files.rows }
}

export async function createItem(input: CreateItemInput, userId: string): Promise<LibraryItem> {
  return tx(async c => {
    const slug = await freeSlug(c, input.title)
    const { rows } = await c.query<LibraryItem>(
      `INSERT INTO mcsa_library_items (slug, title, summary, item_type, category, jurisdiction, tags, owner_clerk_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [slug, input.title, input.summary ?? null, input.item_type, input.category, input.jurisdiction, input.tags, userId],
    )
    const item = rows[0]
    const v = await c.query<{ id: string }>(
      `INSERT INTO mcsa_library_versions (item_id, version_number, body_md, change_note, created_by)
       VALUES ($1, 1, $2, $3, $4) RETURNING id`,
      [item.id, input.body_md, input.change_note || 'Created', userId],
    )
    const done = await c.query<LibraryItem>(
      `UPDATE mcsa_library_items SET current_version_id = $1 WHERE id = $2 RETURNING *`, [v.rows[0].id, item.id],
    )
    return done.rows[0]
  })
}

/**
 * Updates details and, when the body changes, adds a new version.
 * Throws 409 if someone saved after the editor loaded `base_version`.
 */
export async function updateItem(
  id: string, input: UpdateItemInput, userId: string,
): Promise<{ item: LibraryItem; newVersion: number | null }> {
  return tx(async c => {
    const { rows } = await c.query<LibraryItem & { version_number: number; body_md: string }>(
      `SELECT i.*, v.version_number, v.body_md
         FROM mcsa_library_items i LEFT JOIN mcsa_library_versions v ON v.id = i.current_version_id
        WHERE i.id = $1 FOR UPDATE OF i`, [id],
    )
    const cur = rows[0]
    if (!cur) throw new HttpError('Item not found', 404)
    if (cur.status === 'archived') throw new HttpError('Archived items cannot be edited. Restore it to draft first.', 409)
    if (cur.version_number !== input.base_version) {
      throw new HttpError('Someone else saved this item while you were editing. Reload to see their changes.', 409)
    }

    let newVersion: number | null = null
    let versionId = cur.current_version_id
    if (input.body_md !== undefined && input.body_md !== cur.body_md) {
      newVersion = cur.version_number + 1
      const v = await c.query<{ id: string }>(
        `INSERT INTO mcsa_library_versions (item_id, version_number, body_md, change_note, created_by)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [id, newVersion, input.body_md, input.change_note || null, userId],
      )
      versionId = v.rows[0].id
    }

    const slug = input.title && input.title !== cur.title ? await freeSlug(c, input.title, id) : cur.slug
    const { rows: updated } = await c.query<LibraryItem>(
      `UPDATE mcsa_library_items SET
         slug = $2, title = $3, summary = $4, item_type = $5, category = $6, jurisdiction = $7, tags = $8,
         current_version_id = $9, updated_at = now()
       WHERE id = $1 RETURNING *`,
      [
        id, slug, input.title ?? cur.title,
        input.summary !== undefined ? input.summary : cur.summary,
        input.item_type ?? cur.item_type, input.category ?? cur.category,
        input.jurisdiction ?? cur.jurisdiction, input.tags ?? cur.tags, versionId,
      ],
    )
    return { item: updated[0], newVersion }
  })
}

export async function setStatus(
  id: string, from: ItemStatus, to: ItemStatus, note: string | null,
): Promise<LibraryItem> {
  const { rows } = await pool.query<LibraryItem>(
    `UPDATE mcsa_library_items SET
       status = $3,
       review_note = CASE WHEN $3 = 'draft' AND $2 = 'in_review' THEN $4 WHEN $3 = 'in_review' THEN NULL ELSE review_note END,
       submitted_at = CASE WHEN $3 = 'in_review' THEN now() ELSE submitted_at END,
       published_at = CASE WHEN $3 = 'published' THEN now() ELSE published_at END,
       updated_at = now()
     WHERE id = $1 AND status = $2 RETURNING *`,
    [id, from, to, note],
  )
  if (!rows[0]) throw new HttpError('The item changed while you were working. Reload and try again.', 409)
  return rows[0]
}

export async function getStatus(id: string): Promise<ItemStatus | null> {
  const { rows } = await pool.query<{ status: ItemStatus }>(`SELECT status FROM mcsa_library_items WHERE id = $1`, [id])
  return rows[0]?.status ?? null
}

/** The markdown of the item's current version ('' when it has none). */
export async function getCurrentBody(id: string): Promise<string> {
  const { rows } = await pool.query<{ body_md: string }>(
    `SELECT v.body_md FROM mcsa_library_items i
       JOIN mcsa_library_versions v ON v.id = i.current_version_id
      WHERE i.id = $1`, [id],
  )
  return rows[0]?.body_md ?? ''
}

export interface ReaderFilters { q?: string; category?: string; page: number }

/** Published entries only, for the reader view. */
export async function listPublished(f: ReaderFilters): Promise<{ items: LibraryItem[]; total: number }> {
  const where: string[] = [`i.status = 'published'`]
  const params: unknown[] = []
  if (f.q) {
    params.push(f.q)
    const n = params.length
    where.push(`(i.search @@ websearch_to_tsquery('english', $${n}) OR i.title ILIKE '%' || $${n}::text || '%')`)
  }
  if (f.category) { params.push(f.category); where.push(`i.category = $${params.length}`) }
  params.push(PAGE_SIZE, (f.page - 1) * PAGE_SIZE)
  const { rows } = await pool.query<LibraryItem & { total: string }>(
    `SELECT i.*, count(*) OVER () AS total
       FROM mcsa_library_items i
      WHERE ${where.join(' AND ')}
      ORDER BY i.title ASC
      LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  )
  const total = rows[0] ? Number(rows[0].total) : 0
  return { items: rows.map(({ total: _t, ...r }) => r as LibraryItem), total }
}

/** Every published entry with its current text, for the index and quick starts. */
export async function allPublished(): Promise<(LibraryItem & { body_md: string })[]> {
  const { rows } = await pool.query<LibraryItem & { body_md: string | null }>(
    `SELECT i.*, v.body_md FROM mcsa_library_items i
       LEFT JOIN mcsa_library_versions v ON v.id = i.current_version_id
      WHERE i.status = 'published'
      ORDER BY i.title ASC`,
  )
  return rows.map(r => ({ ...r, body_md: r.body_md ?? '' }))
}

/** One published entry with its current text, or null if it is not published. */
export async function getPublished(slug: string): Promise<{ item: LibraryItem; body: string } | null> {
  const { rows } = await pool.query<LibraryItem & { body_md: string | null }>(
    `SELECT i.*, v.body_md FROM mcsa_library_items i
       LEFT JOIN mcsa_library_versions v ON v.id = i.current_version_id
      WHERE i.slug = $1 AND i.status = 'published'`, [slug],
  )
  const row = rows[0]
  if (!row) return null
  const { body_md, ...item } = row
  return { item: item as LibraryItem, body: body_md ?? '' }
}

export async function listVersions(id: string): Promise<Omit<LibraryVersion, 'body_md'>[]> {
  const { rows } = await pool.query(
    `SELECT id, item_id, version_number, change_note, created_by, created_at
       FROM mcsa_library_versions WHERE item_id = $1 ORDER BY version_number DESC`, [id],
  )
  return rows
}

/** Copies an old version forward as the newest version. */
export async function restoreVersion(id: string, versionId: string, userId: string): Promise<number> {
  return tx(async c => {
    const { rows } = await c.query<{ body_md: string; version_number: number }>(
      `SELECT body_md, version_number FROM mcsa_library_versions WHERE id = $1 AND item_id = $2`, [versionId, id],
    )
    const old = rows[0]
    if (!old) throw new HttpError('Version not found', 404)
    const { rows: maxRows } = await c.query<{ max: number }>(
      `SELECT max(version_number) AS max FROM mcsa_library_versions WHERE item_id = $1`, [id],
    )
    const next = Number(maxRows[0].max) + 1
    const v = await c.query<{ id: string }>(
      `INSERT INTO mcsa_library_versions (item_id, version_number, body_md, change_note, created_by)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [id, next, old.body_md, `Restored from version ${old.version_number}`, userId],
    )
    await c.query(`UPDATE mcsa_library_items SET current_version_id = $1, updated_at = now() WHERE id = $2`, [v.rows[0].id, id])
    return next
  })
}

/** Deletes the item (versions and file rows cascade); returns the storage keys to remove. */
export async function deleteItem(id: string): Promise<string[]> {
  return tx(async c => {
    const { rows } = await c.query<{ storage_key: string }>(
      `SELECT storage_key FROM mcsa_library_files WHERE item_id = $1`, [id],
    )
    const del = await c.query(`DELETE FROM mcsa_library_items WHERE id = $1`, [id])
    if (del.rowCount === 0) throw new HttpError('Item not found', 404)
    return rows.map(r => r.storage_key)
  })
}

export async function addFile(f: Omit<LibraryFile, 'created_at' | 'version_id'>): Promise<LibraryFile> {
  const { rows } = await pool.query<LibraryFile>(
    `INSERT INTO mcsa_library_files (id, item_id, version_id, storage_key, filename, mime_type, size_bytes, uploaded_by)
     SELECT $1, $2, i.current_version_id, $3, $4, $5, $6, $7 FROM mcsa_library_items i WHERE i.id = $2
     RETURNING *`,
    [f.id, f.item_id, f.storage_key, f.filename, f.mime_type, f.size_bytes, f.uploaded_by],
  )
  if (!rows[0]) throw new HttpError('Item not found', 404)
  await pool.query(`UPDATE mcsa_library_items SET updated_at = now() WHERE id = $1`, [f.item_id])
  return rows[0]
}

export async function getFile(fileId: string): Promise<LibraryFile | null> {
  const { rows } = await pool.query<LibraryFile>(`SELECT * FROM mcsa_library_files WHERE id = $1`, [fileId])
  return rows[0] ?? null
}
