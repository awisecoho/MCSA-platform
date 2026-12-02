/**
 * Seeds the Content Library with starter Drafts, one or two per category,
 * so the team fills them in through the UI. Safe to re-run: existing slugs
 * are skipped.
 *
 *   DATABASE_URL=... OWNER_CLERK_ID=user_xxx node scripts/seed-library.mjs
 *
 * Bodies are outlines only. Anything with a legal deadline must get a cited
 * source and a review date before it is published.
 */
import pg from 'pg'

const { DATABASE_URL, OWNER_CLERK_ID } = process.env
if (!DATABASE_URL || !OWNER_CLERK_ID) {
  console.error('Set DATABASE_URL and OWNER_CLERK_ID (Andy\'s Clerk user id, starts with user_).')
  process.exit(1)
}

const SOURCE_NOTE = '> Before publishing: cite the source for every deadline or rule, and add the date it was checked.'

const ITEMS = [
  ['photo-standards', 'Photo standards', 'checklist', 'vehicle-damage-appraisal', 'ALL', ['photos'],
    'Required photos for every vehicle inspection.',
    '## Required photos\n\n- [ ] Four corners\n- [ ] VIN plate\n- [ ] Odometer / hour meter\n- [ ] Each damaged area: wide, mid, close-up\n- [ ] Unit number and department markings\n\n## Notes\n'],
  ['supplement-request-guide', 'Supplement request guide', 'guide', 'vehicle-damage-appraisal', 'ALL', ['supplements'],
    'When and how to request a supplement.', '## When a supplement is needed\n\n## What to include\n\n## Turnaround expectations\n'],
  ['acv-worksheet', 'ACV worksheet with comparables', 'tool', 'total-loss-valuation', 'ALL', ['total loss', 'valuation'],
    'Actual cash value worksheet using comparable vehicles.', '## Subject vehicle\n\n## Comparables\n\n| # | Source | Year/Make/Model | Miles | Price | Adjustments |\n| --- | --- | --- | --- | --- | --- |\n\n## Conclusion\n'],
  ['salvage-and-retention', 'Salvage and owner retention notes', 'template', 'total-loss-valuation', 'ALL', ['salvage'],
    'Handling salvage value and owner-retained units.', '## Salvage bids\n\n## Owner retention\n\n## Title handling\n'],
  ['municipal-fleet-guide', 'Police, plow, bus and fire apparatus guide', 'guide', 'municipal-fleet-specialty', 'ALL', ['police', 'fire', 'plow', 'bus'],
    'Upfit equipment to document: lights, radios, cages, lettering, plows.', '## Police units\n\n## Fire apparatus\n\n## Plow trucks\n\n## Buses\n\n## Upfit equipment checklist\n'],
  ['claim-intake-checklist', 'Claim intake checklist', 'checklist', 'municipal-claims-process', 'ALL', ['intake'],
    'Information to collect when a municipal claim comes in.', '## Claimant and vehicle\n\n## Loss details\n\n## Municipal contacts\n\n## Documents requested\n'],
  ['notice-of-claim-pa', 'Notice-of-claim reference: Pennsylvania', 'reference', 'municipal-claims-process', 'PA', ['notice of claim', 'deadlines'],
    'Notice requirements for claims against Pennsylvania municipalities.', `${SOURCE_NOTE}\n\n## Who must give notice\n\n## Deadline\n\n## Where to file\n\n## Sources\n`],
  ['notice-of-claim-ny', 'Notice-of-claim reference: New York', 'reference', 'municipal-claims-process', 'NY', ['notice of claim', 'deadlines'],
    'Notice requirements for claims against New York municipalities.', `${SOURCE_NOTE}\n\n## Who must give notice\n\n## Deadline\n\n## Where to file\n\n## Sources\n`],
  ['scene-inspection-checklist', 'Scene inspection checklist', 'checklist', 'liability-investigation', 'ALL', ['scene'],
    'What to capture at the loss scene.', '## Scene photos\n\n## Measurements\n\n## Witnesses\n\n## Road and weather conditions\n'],
  ['recorded-statement-outline', 'Recorded statement outline', 'template', 'liability-investigation', 'ALL', ['statements'],
    'Question outline for recorded statements.', '## Introduction and consent\n\n## Background\n\n## The loss\n\n## Injuries and damages\n\n## Closing\n'],
  ['recovery-demand-letter', 'Recovery demand letter', 'template', 'subrogation-recovery', 'ALL', ['subrogation'],
    'Template demand letter for recovery from an at-fault party.', '## Letter\n\n[Date]\n\n[Recipient]\n\nRe: [Claim number]\n\n...\n'],
  ['evidence-to-keep', 'Evidence-to-keep list', 'checklist', 'subrogation-recovery', 'ALL', ['subrogation', 'evidence'],
    'What to preserve so recovery is possible.', '- [ ] Damaged parts\n- [ ] Photos with metadata\n- [ ] Police report\n- [ ] Repair invoices\n'],
  ['appraisal-report-template', 'Appraisal report template', 'template', 'reports-forms', 'ALL', ['report'],
    'Standard structure for appraisal reports.', '## Assignment\n\n## Vehicle\n\n## Inspection\n\n## Damage and estimate\n\n## Recommendations\n'],
  ['field-inspection-form', 'Field inspection form', 'form', 'reports-forms', 'ALL', ['inspection'],
    'Form to complete on site.', '## Inspection details\n\n| Field | Value |\n| --- | --- |\n| Date | |\n| Location | |\n| Unit number | |\n'],
  ['appraiser-onboarding', 'Onboarding module for new appraisers', 'module', 'training-modules', 'ALL', ['onboarding'],
    'First-week training for new appraisers.', '## Welcome\n\n## How we work\n\n## Tools and accounts\n\n## First assignments\n'],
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
