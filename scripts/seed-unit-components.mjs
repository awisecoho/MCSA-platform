/**
 * Loads the component maker rows in content/unit-components/components.json
 * as drafts. Safe to re-run: a slug already in the table is skipped, so a row
 * Andy has published is never changed by this script.
 *
 *   DATABASE_URL=... node scripts/seed-unit-components.mjs
 *
 * With --refresh-drafts, a row that is already there and still a draft is
 * brought up to date from the file (new notes, models and dates after a
 * document was read). Published rows are never touched.
 *
 * Run migration 0006 first. Nothing shows on /find until Andy publishes a
 * row from Library > Components.
 */
import { readFileSync } from 'node:fs'
import pg from 'pg'

const { DATABASE_URL } = process.env
if (!DATABASE_URL) {
  console.error('Set DATABASE_URL.')
  process.exit(1)
}

const { components } = JSON.parse(readFileSync(new URL('../content/unit-components/components.json', import.meta.url), 'utf8'))
const pool = new pg.Pool({ connectionString: DATABASE_URL, ssl: DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false } })
const refresh = process.argv.includes('--refresh-drafts')
let created = 0, skipped = 0, refreshed = 0
try {
  for (const c of components) {
    const { rowCount } = await pool.query(
      `INSERT INTO mcsa_unit_components
         (slug, unit_types, component, maker, models, resource_kind, title, source_url, source_date, checked_on, source_status, note)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT (slug) DO NOTHING`,
      [c.slug, c.unit_types, c.component, c.maker, c.models, c.resource_kind, c.title, c.source_url, c.source_date, c.checked_on, c.source_status, c.note],
    )
    if (rowCount) { created++; continue }
    if (refresh) {
      const r = await pool.query(
        `UPDATE mcsa_unit_components SET unit_types=$2, component=$3, maker=$4, models=$5, resource_kind=$6, title=$7,
           source_url=$8, source_date=$9, checked_on=$10, source_status=$11, note=$12, updated_at=now()
         WHERE slug=$1 AND status='draft'`,
        [c.slug, c.unit_types, c.component, c.maker, c.models, c.resource_kind, c.title, c.source_url, c.source_date, c.checked_on, c.source_status, c.note],
      )
      if (r.rowCount) { refreshed++; continue }
    }
    skipped++
  }
  console.log(`Unit components: ${created} created, ${refreshed} drafts refreshed, ${skipped} left as they were.`)
} finally {
  await pool.end()
}
