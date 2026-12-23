/**
 * Seeds the Content Library with the first ten pre-inspection briefings
 * from the MCSA Content Plan, as Drafts to fill in through the UI. Safe to re-run: existing slugs
 * are skipped.
 *
 *   DATABASE_URL=... OWNER_CLERK_ID=user_xxx node scripts/seed-library.mjs
 *
 * Bodies are outlines only. Every fact needs a source link and the date it
 * was checked before it is published.
 */
import pg from 'pg'

const { DATABASE_URL, OWNER_CLERK_ID } = process.env
if (!DATABASE_URL || !OWNER_CLERK_ID) {
  console.error('Set DATABASE_URL and OWNER_CLERK_ID (Andy\'s Clerk user id, starts with user_).')
  process.exit(1)
}

const SOURCE_NOTE = '> Before publishing: OEM procedures come only from public manufacturer sources (otherwise link to the source), every fact gets a source link and the date it was checked, and field advice stays under "Field tips". The library blocks Publish until the Last reviewed date, Facts, Field tips and at least one dated source are filled in.'

/** Outline for a pre-inspection briefing. Headings only; nothing is filled in. */
const briefing = (unit) => `${SOURCE_NOTE}

Last reviewed:

## What this unit is
${unit}

## Facts

### Before you inspect

### Safety and special operations

### What to document

### Repair guides and procedures (public OEM sources)

### Diagrams

### Manufacturer resources

## Field tips

## Sources (link and date checked)
`

/** The first ten briefings from the MCSA Content Plan. */
const ITEMS = [
  ['briefing-street-sweeper', 'Pre-inspection briefing: street sweeper', 'guide', 'municipal-equipment', 'ALL', ['briefing', 'street sweeper'],
    'What to know before inspecting a street sweeper.', briefing('Street sweeper')],
  ['briefing-ev-high-voltage', 'Pre-inspection briefing: EV high-voltage safety', 'guide', 'electric-vehicles', 'ALL', ['briefing', 'ev', 'high voltage'],
    'High-voltage safety before inspecting an electric vehicle.', briefing('Electric vehicle (high-voltage system)')],
  ['briefing-fire-apparatus', 'Pre-inspection briefing: fire apparatus', 'guide', 'fire-apparatus', 'ALL', ['briefing', 'fire'],
    'What to know before inspecting fire apparatus.', briefing('Fire apparatus')],
  ['briefing-ambulance', 'Pre-inspection briefing: ambulance', 'guide', 'emergency-first-responder', 'ALL', ['briefing', 'ambulance'],
    'What to know before inspecting an ambulance.', briefing('Ambulance')],
  ['briefing-school-bus', 'Pre-inspection briefing: school bus', 'guide', 'school-buses', 'ALL', ['briefing', 'school bus'],
    'What to know before inspecting a school bus.', briefing('School bus')],
  ['briefing-otr-tractor', 'Pre-inspection briefing: over-the-road tractor', 'guide', 'over-the-road-trucks', 'ALL', ['briefing', 'tractor'],
    'What to know before inspecting an over-the-road tractor.', briefing('Over-the-road tractor')],
  ['briefing-class-a-rv', 'Pre-inspection briefing: Class A RV', 'guide', 'recreational-vehicles', 'ALL', ['briefing', 'rv'],
    'What to know before inspecting a Class A motorhome.', briefing('Class A RV')],
  ['briefing-transit-bus', 'Pre-inspection briefing: transit bus', 'guide', 'buses', 'ALL', ['briefing', 'transit bus'],
    'What to know before inspecting a transit bus.', briefing('Transit bus')],
  ['briefing-wheel-loader', 'Pre-inspection briefing: wheel loader', 'guide', 'heavy-equipment', 'ALL', ['briefing', 'wheel loader'],
    'What to know before inspecting a wheel loader.', briefing('Wheel loader')],
  ['briefing-passenger-auto-adas', 'Pre-inspection briefing: passenger auto ADAS', 'guide', 'passenger-auto', 'ALL', ['briefing', 'adas'],
    'Driver-assist sensors and calibration to note on a passenger auto.', briefing('Passenger auto with ADAS')],
]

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
         VALUES ($1, 1, $2, 'Starter outline', $3) RETURNING id`, [rows[0].id, body, OWNER_CLERK_ID],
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
