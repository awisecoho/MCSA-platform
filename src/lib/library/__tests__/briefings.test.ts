import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { checkEntryRules, stampReviewed } from '../entry-rules'

const DIR = path.resolve(__dirname, '../../../../content/library/briefings')
const files = readdirSync(DIR).filter(f => f.endsWith('.md'))
const seed = readFileSync(path.resolve(__dirname, '../../../../scripts/seed-library.mjs'), 'utf8')

describe('pre-inspection briefing drafts', () => {
  it('has a file for every briefing the seed script loads, and no others', () => {
    const seeded = Array.from(seed.matchAll(/\['(briefing-[a-z0-9-]+)'/g)).map(m => m[1]).sort()
    expect(files.map(f => f.replace(/\.md$/, '')).sort()).toEqual(seeded)
  })

  it.each(files)('%s waits for Andy\'s review date and meets every other rule', f => {
    const body = readFileSync(path.join(DIR, f), 'utf8')
    const before = checkEntryRules(body)
    expect(before.problems).toEqual(['A "Last reviewed:" line with a date'])
    const reviewed = body.replace(/^Last reviewed:\s*$/m, 'Last reviewed: 2026-12-24')
    expect(checkEntryRules(reviewed).ok).toBe(true)
    const published = stampReviewed(body, '2026-12-24')
    expect(checkEntryRules(published).ok).toBe(true)
    expect(published).not.toContain('Draft written')
  })
})
