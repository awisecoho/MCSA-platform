import { describe, it, expect } from 'vitest'
import { checkEntryRules, sourceLines, hasDate } from '../entry-rules'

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
