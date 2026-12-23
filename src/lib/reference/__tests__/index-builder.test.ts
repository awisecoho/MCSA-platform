import { describe, it, expect } from 'vitest'
import { buildIndex, sortTitle, type IndexEntry } from '../index-builder'

const e = (slug: string, title: string, category: string, tags: string[] = []): IndexEntry =>
  ({ slug, title, summary: null, category, item_type: 'guide', tags })

const entries = [
  e('sweeper', 'Pre-inspection briefing: street sweeper', 'municipal-equipment', ['briefing', 'hydraulics']),
  e('ev', 'Pre-inspection briefing: EV high-voltage safety', 'electric-vehicles', ['briefing', 'EV', 'high voltage']),
  e('ladder', 'Aerial ladder inspection points', 'fire-apparatus', ['aerial ladder', 'hydraulics']),
  e('old', 'Old claims note', 'reports-forms', []),
]

describe('library index', () => {
  it('groups by vehicle category, known categories first', () => {
    const idx = buildIndex(entries)
    expect(idx.byCategory.map(g => g.key)).toEqual(['electric-vehicles', 'fire-apparatus', 'municipal-equipment', 'reports-forms'])
    expect(idx.total).toBe(4)
  })

  it('groups by system from tags, ignoring case', () => {
    const idx = buildIndex(entries)
    const hyd = idx.bySystem.find(g => g.key === 'hydraulics')!
    expect(hyd.entries.map(x => x.slug)).toEqual(['ladder', 'sweeper'])
    expect(idx.bySystem.find(g => g.key === 'high-voltage-battery')!.entries.map(x => x.slug)).toEqual(['ev'])
    expect(idx.bySystem.find(g => g.key === 'brakes')).toBeUndefined()
  })

  it('files titles A to Z by subject and lists terms without organizing tags', () => {
    const idx = buildIndex(entries)
    const s = idx.aToZ.find(g => g.letter === 'S')!
    expect(s.titles.map(x => x.slug)).toEqual(['sweeper'])
    const allTerms = idx.aToZ.flatMap(g => g.terms.map(t => t.term))
    expect(allTerms).toContain('hydraulics')
    expect(allTerms).not.toContain('briefing')
    expect(idx.aToZ.map(g => g.letter)).toEqual(['A', 'E', 'H', 'O', 'S'])
  })

  it('strips the briefing prefix for sorting', () => {
    expect(sortTitle('Pre-inspection briefing: school bus')).toBe('school bus')
  })

  it('is empty when nothing is published', () => {
    const idx = buildIndex([])
    expect(idx.byCategory).toEqual([])
    expect(idx.aToZ).toEqual([])
  })
})
