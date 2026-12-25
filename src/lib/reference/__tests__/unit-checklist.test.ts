import { describe, it, expect } from 'vitest'
import { buildChecklist, checklistCoverage } from '../unit-checklist'
import { COMPONENTS_BY_UNIT_TYPE, type UnitComponent } from '../unit-components'
import type { UnitFact } from '../unit-facts'
import { DRAFT_FACTS } from '../unit-facts-data'
import { DRAFT_COMPONENTS } from '../unit-components-data'
import { UNIT_TYPES } from '../unit-types'

const fact = (over: Partial<UnitFact> = {}): UnitFact => ({
  slug: 'test-fact', unit_types: ['ambulance'], builder: null, model: null, model_years: null, kind: 'tag_location',
  fact: 'A plate sits on the forward wall.', source_label: 'Some standard', source_url: 'https://example.gov/x',
  source_date: null, checked_on: '2026-12-24', ...over,
})

const row = (over: Partial<UnitComponent> = {}): UnitComponent => ({
  slug: 'test-row', unit_types: ['plow-truck'], component: 'Front plow', maker: 'Maker', models: null,
  resource_kind: 'manual', title: 'Owner manual', source_url: 'https://example.com/m.pdf', source_date: null,
  checked_on: '2026-12-25', source_status: 'read', note: 'Parts lists with item numbers.', ...over,
})

describe('buildChecklist', () => {
  it('puts tag facts under identify, with their source', () => {
    const list = buildChecklist('ambulance', [fact()], [])
    const identify = list.sections.find(s => s.key === 'identify')!
    expect(identify.items).toHaveLength(1)
    expect(identify.items[0].source).toEqual({ label: 'Some standard', url: 'https://example.gov/x', date: null })
  })

  it('sorts facts into the section for their kind', () => {
    const list = buildChecklist('ambulance', [
      fact({ slug: 'a', kind: 'testing' }), fact({ slug: 'b', kind: 'recall' }),
      fact({ slug: 'c', kind: 'handling' }), fact({ slug: 'd', kind: 'build_spec' }), fact({ slug: 'e', kind: 'component' }),
    ], [])
    const keys = (k: string) => list.sections.find(s => s.key === k)!.items.map(i => i.key)
    expect(keys('checks')).toEqual(['a'])
    expect(keys('recalls')).toEqual(['b'])
    expect(keys('handling')).toEqual(['c'])
    expect(keys('components')).toEqual(['d', 'e'])
    expect(keys('identify')).toEqual([])
  })

  it('lists every part in inspection order, even with no documents', () => {
    const list = buildChecklist('plow-truck', [], [row()])
    const parts = list.sections.find(s => s.key === 'components')!.components!
    expect(parts.map(p => p.component)).toEqual(COMPONENTS_BY_UNIT_TYPE['plow-truck'])
    expect(parts.find(p => p.component === 'Front plow')!.documents[0].source?.url).toBe('https://example.com/m.pdf')
    expect(parts.find(p => p.component === 'Wing plow')!.documents).toEqual([])
  })

  it('ignores facts and rows for other unit types', () => {
    const list = buildChecklist('plow-truck', [fact()], [row({ unit_types: ['dump-truck'], component: 'Dump body' })])
    expect(list.factCount).toBe(0)
    expect(list.componentCount).toBe(0)
  })

  it('names the builder and model a fact is limited to', () => {
    const list = buildChecklist('ambulance', [fact({ builder: 'Demers', model: 'MX164A', model_years: '2024' })], [])
    expect(list.sections[0].items[0].appliesTo).toBe('Demers MX164A, 2024')
  })

  it('every line that states something carries a source', () => {
    for (const t of UNIT_TYPES) {
      const list = buildChecklist(t.slug, DRAFT_FACTS, DRAFT_COMPONENTS)
      for (const s of list.sections) {
        for (const i of s.items) expect(i.source?.url).toMatch(/^https:\/\//)
        for (const p of s.components ?? []) for (const d of p.documents) expect(d.source?.url).toMatch(/^https:\/\//)
      }
    }
  })

  it('counts parts with documents', () => {
    expect(checklistCoverage(buildChecklist('plow-truck', [], [row()]))).toEqual({ covered: 1, total: COMPONENTS_BY_UNIT_TYPE['plow-truck'].length })
  })
})
