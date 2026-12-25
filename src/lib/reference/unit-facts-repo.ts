/** Database reads and writes for builder and model facts (migration 0005). */
import { pool } from '@/lib/db'
import type { UnitFact } from './unit-facts'

export interface UnitFactRow extends UnitFact {
  id: string
  status: 'draft' | 'published'
  reviewed_on: string | null
  published_at: string | null
}

const COLUMNS = `id, slug, unit_types, builder, model, model_years, kind, fact, source_label, source_url,
  source_date, to_char(checked_on, 'YYYY-MM-DD') AS checked_on, status,
  to_char(reviewed_on, 'YYYY-MM-DD') AS reviewed_on, published_at`

/** Published facts for one unit type. Returns [] if the table is not there yet. */
export async function publishedFactsFor(unitType: string): Promise<UnitFactRow[]> {
  try {
    const { rows } = await pool.query(
      `SELECT ${COLUMNS} FROM mcsa_unit_facts WHERE status = 'published' AND $1 = ANY(unit_types)
        ORDER BY builder NULLS FIRST, kind, slug`, [unitType])
    return rows as UnitFactRow[]
  } catch (err) {
    if ((err as { code?: string }).code === '42P01') return [] // table not created yet
    throw err
  }
}

/** Every fact, drafts first, for the admin review page. */
export async function allFacts(): Promise<UnitFactRow[]> {
  try {
    const { rows } = await pool.query(
      `SELECT ${COLUMNS} FROM mcsa_unit_facts ORDER BY status, unit_types[1], builder NULLS FIRST, slug`)
    return rows as UnitFactRow[]
  } catch (err) {
    if ((err as { code?: string }).code === '42P01') return []
    throw err
  }
}

/** Publish a draft fact, stamping the review date. Returns null if it was not a draft. */
export async function publishFact(id: string, userId: string, isoDate: string): Promise<UnitFactRow | null> {
  const { rows } = await pool.query(
    `UPDATE mcsa_unit_facts
        SET status = 'published', reviewed_on = $2::date, published_by = $3, published_at = now(), updated_at = now()
      WHERE id = $1 AND status = 'draft'
      RETURNING id, slug, status`, [id, isoDate, userId])
  return (rows[0] as UnitFactRow) ?? null
}

/** Take a published fact back to draft. Returns null if it was not published. */
export async function unpublishFact(id: string): Promise<UnitFactRow | null> {
  const { rows } = await pool.query(
    `UPDATE mcsa_unit_facts
        SET status = 'draft', reviewed_on = NULL, published_by = NULL, published_at = NULL, updated_at = now()
      WHERE id = $1 AND status = 'published'
      RETURNING id, slug, status`, [id])
  return (rows[0] as UnitFactRow) ?? null
}

/**
 * Publish many draft facts at once, stamping the review date. Rows that are no
 * longer drafts are left alone. Returns the slugs that were published.
 */
export async function publishFactsByIds(ids: string[], userId: string, isoDate: string): Promise<string[]> {
  if (ids.length === 0) return []
  const { rows } = await pool.query(
    `UPDATE mcsa_unit_facts
        SET status = 'published', reviewed_on = $2::date, published_by = $3, published_at = now(), updated_at = now()
      WHERE id = ANY($1::uuid[]) AND status = 'draft'
      RETURNING slug`, [ids, isoDate, userId])
  return rows.map(r => (r as { slug: string }).slug)
}
