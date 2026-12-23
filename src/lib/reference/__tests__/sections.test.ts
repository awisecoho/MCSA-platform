import { describe, it, expect } from 'vitest'
import { extractSection, extractLinks } from '../sections'

const body = `Last reviewed: 2026-12-23

## Facts
### Before you inspect
Check the chocks.
### What to document
- VIN plate
- Hour meter
### Diagrams

## Field tips
Bring a light.

## Sources (link and date checked)
- [Maker service page](https://example.com/service), checked 2026-12-23
- Maker bulletin, https://example.com/bulletin.pdf, checked 2026-12-20
`

describe('sections', () => {
  it('reads a sub-section up to the next heading of the same level', () => {
    expect(extractSection(body, 'what to document')).toBe('- VIN plate\n- Hour meter')
  })

  it('reads a top section including its sub-sections', () => {
    expect(extractSection(body, 'facts')).toContain('Hour meter')
    expect(extractSection(body, 'facts')).not.toContain('Bring a light')
  })

  it('returns an empty string for a missing section', () => {
    expect(extractSection(body, 'wiring')).toBe('')
  })

  it('pulls links with their labels', () => {
    expect(extractLinks(extractSection(body, 'sources'))).toEqual([
      { label: 'Maker service page', url: 'https://example.com/service' },
      { label: 'Maker bulletin', url: 'https://example.com/bulletin.pdf' },
    ])
  })
})
