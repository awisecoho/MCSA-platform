/**
 * Seeds the Content Library with the pre-inspection briefings, as Drafts for
 * Andy to review in the library. Safe to re-run: existing slugs are skipped.
 *
 *   DATABASE_URL=... OWNER_CLERK_ID=user_xxx node scripts/seed-library.mjs
 *
 * Each body is a markdown file in content/library/briefings/<slug>.md,
 * written from dated public sources. Facts are kept apart from field tips,
 * and nothing is published: Andy checks each one and fills in the Last
 * reviewed date before he publishes it.
 */
import { readFileSync } from 'node:fs'
import pg from 'pg'

const { DATABASE_URL, OWNER_CLERK_ID } = process.env
if (!DATABASE_URL || !OWNER_CLERK_ID) {
  console.error('Set DATABASE_URL and OWNER_CLERK_ID (Andy\'s Clerk user id, starts with user_).')
  process.exit(1)
}

const body = (slug) => readFileSync(new URL(`../content/library/briefings/${slug}.md`, import.meta.url), 'utf8')

/** [slug, title, type, category, jurisdiction, tags, summary] for each briefing. */
const BRIEFINGS = [
  ['briefing-plow-truck', 'Pre-inspection briefing: plow truck', 'guide', 'municipal-equipment', 'ALL', ['briefing', 'plow truck', 'snow plow', 'spreader truck'],
    'What to check and document before inspecting a plow truck.'],
  ['briefing-street-sweeper', 'Pre-inspection briefing: street sweeper', 'guide', 'municipal-equipment', 'ALL', ['briefing', 'street sweeper'],
    'Sweeper types and what to document before inspecting a street sweeper.'],
  ['briefing-refuse-truck', 'Pre-inspection briefing: garbage or refuse truck', 'guide', 'municipal-equipment', 'ALL', ['briefing', 'garbage truck', 'refuse truck'],
    'Compaction body hazards and what to document on a refuse truck.'],
  ['briefing-bucket-truck', 'Pre-inspection briefing: bucket or boom truck', 'guide', 'municipal-equipment', 'ALL', ['briefing', 'bucket truck', 'aerial device'],
    'Aerial device rules and what to document before inspecting a bucket truck.'],
  ['briefing-fire-apparatus', 'Pre-inspection briefing: fire apparatus', 'guide', 'fire-apparatus', 'ALL', ['briefing', 'fire engine', 'fire truck', 'ladder truck'],
    'Which NFPA standards apply and what to document on fire apparatus.'],
  ['briefing-ambulance', 'Pre-inspection briefing: ambulance', 'guide', 'emergency-first-responder', 'ALL', ['briefing', 'ambulance'],
    'Ambulance types, the builder label and what to document.'],
  ['briefing-school-bus', 'Pre-inspection briefing: school bus', 'guide', 'school-buses', 'ALL', ['briefing', 'school bus'],
    'How federal rules define a school bus, and what to document.'],
  ['briefing-transit-bus', 'Pre-inspection briefing: transit bus', 'guide', 'buses', 'ALL', ['briefing', 'transit bus'],
    'Useful life, carrier records and what to document on a transit bus.'],
  ['briefing-otr-tractor', 'Pre-inspection briefing: tractor-trailer', 'guide', 'over-the-road-trucks', 'ALL', ['briefing', 'tractor trailer', 'semi'],
    'Carrier inspection records to ask for, and what to document.'],
  ['briefing-rv-motorhome', 'Pre-inspection briefing: RV or motorhome', 'guide', 'recreational-vehicles', 'ALL', ['briefing', 'rv', 'motorhome'],
    'RV types, the standards they are built to, and what to document.'],
  ['briefing-ev-high-voltage', 'Pre-inspection briefing: EV high-voltage safety', 'guide', 'electric-vehicles', 'ALL', ['briefing', 'electric vehicle', 'hybrid'],
    'High-voltage battery safety before inspecting a damaged EV or hybrid.'],
  ['briefing-heavy-equipment', 'Pre-inspection briefing: heavy equipment', 'guide', 'heavy-equipment', 'ALL', ['briefing', 'heavy equipment', 'wheel loader', 'backhoe'],
    'PINs, theft checks and what to document on loaders and similar machines.'],
  ['briefing-passenger-auto-adas', 'Pre-inspection briefing: passenger auto driver assistance', 'guide', 'passenger-auto', 'ALL', ['briefing', 'adas', 'car', 'suv'],
    'Driver assistance sensors to note on a car, SUV or pickup.'],
]

const ITEMS = BRIEFINGS.map(([slug, ...rest]) => [slug, ...rest, body(slug)])

const pool = new pg.Pool({ connectionString: DATABASE_URL, ssl: DATABASE_URL.includes('localhost') || DATABASE_URL.includes('host=/') ? false : { rejectUnauthorized: false } })
let created = 0, skipped = 0
try {
  for (const [slug, title, type, category, jurisdiction, tags, summary, body] of ITEMS) {
    const c = await pool.connect()
    try {
      await c.query('BEGIN')
      const { rows } = await c.query(
        `INSERT INTO mcsa_library_items (slug, title, summary, item_type, category, jurisdiction, tags, owner_clerk_id)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (slug) DO NOTHING RETURNING id`,
        [slug, title, summary, type, category, jurisdiction, tags, OWNER_CLERK_ID],
      )
      if (!rows[0]) { skipped++; await c.query('ROLLBACK'); continue }
      const v = await c.query(
        `INSERT INTO mcsa_library_versions (item_id, version_number, body_md, change_note, created_by)
         VALUES ($1, 1, $2, 'First draft from public sources, for Andy\'s review', $3) RETURNING id`, [rows[0].id, body, OWNER_CLERK_ID],
      )
      await c.query(`UPDATE mcsa_library_items SET current_version_id = $1 WHERE id = $2`, [v.rows[0].id, rows[0].id])
      await c.query('COMMIT')
      created++
    } catch (err) {
      await c.query('ROLLBACK'); throw err
    } finally { c.release() }
  }
  console.log(`Library seed: ${created} created, ${skipped} already there.`)
} finally {
  await pool.end()
}
