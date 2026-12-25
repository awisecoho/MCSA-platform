/** Database reads and writes for component makers (migration 0006). */
import { pool } from '@/lib/db'
import type { UnitComponent } from './unit-components'

export interface UnitComponentRow extends UnitComponent {
  id: string
  status: 'draft' | 'published'
  reviewed_on: string | null
  published_at: string | null
}

const COLUMNS = `id, slug, unit_types, component, maker, models, resource_kind, title, source_url, source_date,
  to_char(checked_on, 'YYYY-MM-DD') AS checked_on, source_status, note, status,
  to_char(reviewed_on, 'YYYY-MM-DD') AS reviewed_on, published_at`

function missingTable(err: unknown): boolean {
  return (err as { code?: string }).code === '42P01'
}

/** Published rows for one unit type. Returns [] if the table is not there yet. */
export async function publishedComponentsFor(unitType: string): Promise<UnitComponentRow[]> {
  try {
    const { rows } = await pool.query(
      `SELECT ${COLUMNS} FROM mcsa_unit_components WHERE status = 'published' AND $1 = ANY(unit_types)
        ORDER BY component, maker NULLS FIRST, slug`, [unitType])
    return rows as UnitComponentRow[]
  } catch (err) {
    if (missingTable(err)) return []
    throw err
  }
}

/** Every row, drafts first, for the admin review page. */
export async function allComponents(): Promise<UnitComponentRow[]> {
  try {
    const { rows } = await pool.query(
      `SELECT ${COLUMNS} FROM mcsa_unit_components ORDER BY status, unit_types[1], component, maker NULLS FIRST, slug`)
    return rows as UnitComponentRow[]
  } catch (err) {
    if (missingTable(err)) return []
    throw err
  }
}

/** Publish a draft row, stamping the review date. Returns null if it was not a draft. */
export async function publishComponent(id: string, userId: string, isoDate: string): Promise<UnitComponentRow | null> {
  const { rows } = await pool.query(
    `UPDATE mcsa_unit_components
        SET status = 'published', reviewed_on = $2::date, published_by = $3, published_at = now(), updated_at = now()
      WHERE id = $1 AND status = 'draft'
      RETURNING id, slug, status`, [id, isoDate, userId])
  return (rows[0] as UnitComponentRow) ?? null
}

/** Take a published row back to draft. Returns null if it was not published. */
export async function unpublishComponent(id: string): Promise<UnitComponentRow | null> {
  const { rows } = await pool.query(
    `UPDATE mcsa_unit_components
        SET status = 'draft', reviewed_on = NULL, published_by = NULL, published_at = NULL, updated_at = now()
      WHERE id = $1 AND status = 'published'
      RETURNING id, slug, status`, [id])
  return (rows[0] as UnitComponentRow) ?? null
}

/**
 * Publish many draft rows at once, stamping the review date. Rows that are no
 * longer drafts are left alone. Returns the slugs that were published.
 */
export async function publishComponentsByIds(ids: string[], userId: string, isoDate: string): Promise<string[]> {
  if (ids.length === 0) return []
  const { rows } = await pool.query(
    `UPDATE mcsa_unit_components
        SET status = 'published', reviewed_on = $2::date, published_by = $3, published_at = now(), updated_at = now()
      WHERE id = ANY($1::uuid[]) AND status = 'draft'
      RETURNING slug`, [ids, isoDate, userId])
  return rows.map(r => (r as { slug: string }).slug)
}
