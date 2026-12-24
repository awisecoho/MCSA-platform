import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { DRAFT_FACTS } from '../unit-facts-data'
import { FACT_KINDS, factProblems, groupFacts, buildersByUnitType, withBuilderTerms, modelLine, reviewDateToday, type UnitFact } from '../unit-facts'
import { UNIT_TYPES, searchUnitTypes } from '../unit-types'

const fact = (over: Partial<UnitFact> = {}): UnitFact => ({
  slug: 'test-fact', unit_types: ['ambulance'], builder: null, model: null, model_years: null, kind: 'tag_location',
  fact: 'A plate sits on the forward wall.', source_label: 'Some standard', source_url: 'https://example.gov/x',
  source_date: null, checked_on: '2026-12-24', ...over,
})

describe('checked-in unit facts', () => {
  it('every fact passes the same checks as the table', () => {
    const bad = DRAFT_FACTS.map(f => ({ slug: f.slug, problems: factProblems(f) })).filter(r => r.problems.length)
    expect(bad).toEqual([])
  })

  it('slugs are unique', () => {
    const slugs = DRAFT_FACTS.map(f => f.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('covers every unit type the site has', () => {
    const covered = new Set(DRAFT_FACTS.flatMap(f => f.unit_types))
    expect(UNIT_TYPES.map(t => t.slug).filter(s => !covered.has(s))).toEqual([])
  })

  it('every unit type has at least one tag or plate fact', () => {
    const missing = UNIT_TYPES.filter(t => !DRAFT_FACTS.some(f => f.kind === 'tag_location' && f.unit_types.includes(t.slug)))
    expect(missing.map(t => t.slug)).toEqual([])
  })

  it('uses only the kinds the table allows', () => {
    const sql = readFileSync(new URL('../../../../migrations/0005_unit_facts.sql', import.meta.url), 'utf8')
    for (const k of FACT_KINDS) expect(sql).toContain(`'${k}'`)
  })
})

describe('factProblems', () => {
  it('passes a good fact', () => expect(factProblems(fact())).toEqual([]))
  it('needs an https source and a real date', () => {
    expect(factProblems(fact({ source_url: 'http://x.gov' }))).toContain('source url')
    expect(factProblems(fact({ checked_on: '24/12/2026' }))).toContain('checked date')
  })
  it('rejects unknown unit types and a model with no builder', () => {
    expect(factProblems(fact({ unit_types: ['spaceship'] }))).toContain('unknown unit type spaceship')
    expect(factProblems(fact({ model: 'MXP150' }))).toContain('model without builder')
  })
})

describe('groupFacts', () => {
  const facts = [
    fact({ slug: 'a', builder: 'Demers', model: 'MXP150', kind: 'recall' }),
    fact({ slug: 'b', kind: 'testing' }),
    fact({ slug: 'c', kind: 'tag_location' }),
    fact({ slug: 'd', builder: 'Braun' }),
    fact({ slug: 'e', unit_types: ['school-bus'] }),
  ]
  it('puts general facts first, then builders by name, and leaves out other unit types', () => {
    const groups = groupFacts(facts, 'ambulance')
    expect(groups.map(g => g.heading)).toEqual(['Every builder', 'Braun', 'Demers'])
    expect(groups[0].facts.map(f => f.slug)).toEqual(['c', 'b'])
  })
})

describe('builder search', () => {
  const types = withBuilderTerms(UNIT_TYPES, DRAFT_FACTS)
  it('finds ambulances from a builder name', () => {
    expect(searchUnitTypes('Demers ambulance', types).map(t => t.slug)).toEqual(['ambulance'])
    expect(searchUnitTypes('demers', types).map(t => t.slug)).toEqual(['ambulance'])
  })
  it('lists builders per unit type', () => {
    expect(buildersByUnitType(DRAFT_FACTS).ambulance).toContain('Demers')
  })
})

describe('small helpers', () => {
  it('modelLine joins model and years', () => {
    expect(modelLine({ model: 'MXP150', model_years: '2022' })).toBe('MXP150, 2022')
    expect(modelLine({ model: null, model_years: null })).toBeNull()
  })
  it('reviewDateToday uses New York time', () => {
    expect(reviewDateToday(new Date('2026-12-25T03:00:00Z'))).toBe('2026-12-24')
  })
})
