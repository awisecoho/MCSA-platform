import { describe, it, expect } from 'vitest'
import {
  checkEntryRules, sourceLines, hasDate, stripReviewerNote, stampReviewed, onlyNeedsReviewDate, todayInNewYork,
} from '../entry-rules'

const good = `Last reviewed: 2026-12-23

## What this unit is
A street sweeper.

## Facts
### Before you inspect
Some fact.

## Field tips
Bring a flashlight.

## Sources (link and date checked)
- Maker's service page, https://example.com/sweeper, checked 2026-12-23
`

describe('entry rules', () => {
  it('passes a complete entry', () => {
    const r = checkEntryRules(good)
    expect(r.ok).toBe(true)
    expect(r.problems).toEqual([])
  })

  it('needs a last reviewed date', () => {
    const r = checkEntryRules(good.replace('Last reviewed: 2026-12-23', 'Last reviewed:'))
    expect(r.ok).toBe(false)
    expect(r.checks.find(c => c.key === 'last_reviewed')?.ok).toBe(false)
  })

  it('needs facts and field tips as separate sections', () => {
    const r = checkEntryRules(good.replace('## Field tips', '### Field tips'))
    expect(r.checks.find(c => c.key === 'field_tips')?.ok).toBe(false)
    expect(checkEntryRules(good.replace('## Facts', 'Facts')).checks.find(c => c.key === 'facts')?.ok).toBe(false)
  })

  it('needs at least one source with a link and a checked date', () => {
    expect(checkEntryRules(good.replace(', checked 2026-12-23', '')).checks.find(c => c.key === 'sources')?.ok).toBe(false)
    expect(checkEntryRules(good.replace('https://example.com/sweeper', 'the maker')).checks.find(c => c.key === 'sources')?.ok).toBe(false)
  })

  it('does not count a date that is only inside the link', () => {
    const body = good.replace('https://example.com/sweeper, checked 2026-12-23', 'https://example.com/2026-12-23/sweeper')
    expect(sourceLines(body)).toEqual([])
  })

  it('reads common date forms', () => {
    expect(hasDate('checked December 23, 2026')).toBe(true)
    expect(hasDate('checked 12/23/2026')).toBe(true)
    expect(hasDate('checked recently')).toBe(false)
  })

  it('treats an empty body as failing every rule', () => {
    expect(checkEntryRules('').problems).toHaveLength(4)
  })
})

describe('review and publish', () => {
  const draft = `> Draft written on 2026-12-24 from public sources for Andy's review. Check each fact.

Last reviewed:

## Facts
Some fact.

## Field tips
Bring a flashlight.

## Sources (link and date checked)
- Maker's page, https://example.com/a, checked 2026-12-24
`

  it('takes off the note to the reviewer at the top', () => {
    expect(stripReviewerNote(draft).startsWith('Last reviewed:')).toBe(true)
  })

  it('keeps a blockquote that is not a draft note', () => {
    const body = '> Always chock the wheels.\n\n## Facts\nx'
    expect(stripReviewerNote(body)).toBe(body)
  })

  it('keeps a draft note that is not at the top', () => {
    const body = 'Last reviewed:\n\n> Draft for review\n'
    expect(stripReviewerNote(body)).toBe(body)
  })

  it('dates the Last reviewed line and then passes every rule', () => {
    const before = checkEntryRules(draft)
    expect(before.ok).toBe(false)
    expect(onlyNeedsReviewDate(before)).toBe(true)
    const out = stampReviewed(draft, '2026-12-24')
    expect(out.split('\n')[0]).toBe('Last reviewed: 2026-12-24')
    expect(out).not.toContain('Draft written')
    expect(checkEntryRules(out).ok).toBe(true)
  })

  it('replaces an older review date', () => {
    const out = stampReviewed(good, '2027-01-05')
    expect(out).toContain('Last reviewed: 2027-01-05')
    expect(out).not.toContain('2026-12-23\n\n## What')
  })

  it('adds the line when an entry has none', () => {
    const out = stampReviewed('## Facts\nx', '2026-12-24')
    expect(out).toBe('Last reviewed: 2026-12-24\n\n## Facts\nx')
  })

  it('refuses a date that is not YYYY-MM-DD', () => {
    expect(() => stampReviewed(draft, '12/24/2026')).toThrow()
  })

  it('does not count a draft missing its sources as only needing a date', () => {
    expect(onlyNeedsReviewDate(checkEntryRules(draft.replace(/## Sources[\s\S]*/, '')))).toBe(false)
  })

  it('uses the New York date', () => {
    expect(todayInNewYork(new Date('2026-12-25T03:00:00Z'))).toBe('2026-12-24')
    expect(todayInNewYork(new Date('2026-12-25T06:00:00Z'))).toBe('2026-12-25')
  })
})
