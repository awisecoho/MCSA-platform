import { describe, it, expect } from 'vitest'
import { DRAFT_COMPONENTS } from '../unit-components-data'
import { COMPONENTS_BY_UNIT_TYPE, RESOURCE_KINDS, componentProblems, groupComponents, makersByUnitType, withMakerTerms, coverage, type UnitComponent } from '../unit-components'
import { UNIT_TYPES, searchUnitTypes } from '../unit-types'

const row = (over: Partial<UnitComponent> = {}): UnitComponent => ({
  slug: 'test-row', unit_types: ['plow-truck'], component: 'Front plow', maker: 'Acme', models: null, resource_kind: 'manual',
  title: 'Acme plow manual', source_url: 'https://example.com/manual.pdf', source_date: null, checked_on: '2026-12-24',
  source_status: 'found', note: null, ...over,
})

describe('checked-in component rows', () => {
  it('every row passes the same checks as the table', () => {
    const bad = DRAFT_COMPONENTS.map(c => ({ slug: c.slug, problems: componentProblems(c) })).filter(r => r.problems.length)
    expect(bad).toEqual([])
  })

  it('slugs are unique', () => {
    const slugs = DRAFT_COMPONENTS.map(c => c.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('only a row that was read carries a note, except a warning about where it is hosted', () => {
    const notes = DRAFT_COMPONENTS.filter(c => c.source_status === 'found' && c.note)
    for (const c of notes) expect(c.note).toMatch(/Hosted|Link opens/)
  })

  it('every row that was read carries a note from that reading', () => {
    expect(DRAFT_COMPONENTS.filter(c => c.source_status === 'read' && !c.note).map(c => c.slug)).toEqual([])
  })

  it('every unit type has a parts list', () => {
    expect(UNIT_TYPES.map(t => t.slug).filter(s => !COMPONENTS_BY_UNIT_TYPE[s]?.length)).toEqual([])
  })
})

describe('componentProblems', () => {
  it('passes a good row', () => expect(componentProblems(row())).toEqual([]))
  it('rejects a part that is not on the unit type', () => {
    expect(componentProblems(row({ component: 'Fire pump' }))).toContain('Fire pump is not a part of plow-truck')
  })
  it('rejects an http link, a bad kind and models without a maker', () => {
    const p = componentProblems(row({ source_url: 'http://x.com', resource_kind: 'brochure' as never, maker: null, models: 'X1' }))
    expect(p).toEqual(expect.arrayContaining(['source url', 'kind brochure', 'models without maker']))
  })
  it('lists every resource kind once', () => expect(new Set(RESOURCE_KINDS).size).toBe(RESOURCE_KINDS.length))
})

describe('groupComponents', () => {
  it('keeps every part in order and puts read rows first within a maker', () => {
    const g = groupComponents([
      row({ slug: 'b', maker: 'Zed' }),
      row({ slug: 'a', maker: 'Acme', source_status: 'found' }),
      row({ slug: 'c', maker: 'Acme', source_status: 'read', note: 'A read manual.' }),
    ], 'plow-truck')
    expect(g.map(x => x.component)).toEqual(COMPONENTS_BY_UNIT_TYPE['plow-truck'])
    const plow = g.find(x => x.component === 'Front plow')!
    expect(plow.rows.map(r => r.slug)).toEqual(['c', 'a', 'b'])
    expect(plow.makers).toEqual(['Acme', 'Zed'])
  })
  it('counts coverage', () => {
    expect(coverage([row()], 'plow-truck')).toEqual({ covered: 1, total: COMPONENTS_BY_UNIT_TYPE['plow-truck'].length })
  })
})

describe('maker search terms', () => {
  it('finds plow trucks by a plow maker', () => {
    const types = withMakerTerms(UNIT_TYPES, DRAFT_COMPONENTS)
    expect(searchUnitTypes('viking', types).map(t => t.slug)).toContain('plow-truck')
    expect(makersByUnitType(DRAFT_COMPONENTS)['bucket-truck']).toEqual(expect.arrayContaining(['Altec', 'Versalift']))
  })
})
