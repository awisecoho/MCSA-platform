/**
 * Loads the builder and model facts in content/unit-facts/facts.json as
 * drafts. Safe to re-run: a slug already in the table is skipped, so a fact
 * Andy has published is never changed by this script.
 *
 *   DATABASE_URL=... node scripts/seed-unit-facts.mjs
 *
 * Run migration 0005 first. Nothing shows on /find until Andy publishes a
 * fact from Library > Unit facts.
 */
import { readFileSync } from 'node:fs'
import pg from 'pg'

const { DATABASE_URL } = process.env
if (!DATABASE_URL) {
  console.error('Set DATABASE_URL.')
  process.exit(1)
}

const { facts } = JSON.parse(readFileSync(new URL('../content/unit-facts/facts.json', import.meta.url), 'utf8'))
const pool = new pg.Pool({ connectionString: DATABASE_URL, ssl: DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false } })
let created = 0, skipped = 0
try {
  for (const f of facts) {
    const { rowCount } = await pool.query(
      `INSERT INTO mcsa_unit_facts
         (slug, unit_types, builder, model, model_years, kind, fact, source_label, source_url, source_date, checked_on)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (slug) DO NOTHING`,
      [f.slug, f.unit_types, f.builder, f.model, f.model_years, f.kind, f.fact, f.source_label, f.source_url, f.source_date, f.checked_on],
    )
    if (rowCount) created++; else skipped++
  }
  console.log(`Unit facts: ${created} created, ${skipped} already there.`)
} finally {
  await pool.end()
}
