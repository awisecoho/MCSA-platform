import { describe, it, expect } from 'vitest'
import { unitReviewFor } from '../unit-review'
import { COMPONENTS_BY_UNIT_TYPE } from '@/lib/reference/unit-components'
import { DRAFT_FACTS as allFacts } from '@/lib/reference/unit-facts-data'
import { DRAFT_COMPONENTS as allRows } from '@/lib/reference/unit-components-data'

describe('unit-type file review', () => {
  it('has one parts check for every part of the unit type', () => {
    for (const [type, parts] of Object.entries(COMPONENTS_BY_UNIT_TYPE)) {
      const review = unitReviewFor(type, allFacts, allRows)
      const ids = review.groups.find(g => g.key === 'parts')?.items.filter(i => i.id.startsWith('part-')) ?? []
      expect(ids.length).toBe(parts.length)
    }
  })

  it('has unique ids within each unit type', () => {
    for (const type of Object.keys(COMPONENTS_BY_UNIT_TYPE)) {
      const ids = unitReviewFor(type, allFacts, allRows).groups.flatMap(g => g.items.map(i => i.id))
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('shows a source with every check that rests on a fact', () => {
    for (const type of Object.keys(COMPONENTS_BY_UNIT_TYPE)) {
      for (const g of unitReviewFor(type, allFacts, allRows).groups) {
        for (const i of g.items) {
          if (i.id.startsWith('plate-') || i.id.startsWith('build-') || i.id.startsWith('check-') || (i.id.startsWith('recall-') && i.id !== 'recall-lookup')) {
            expect(i.sources.length).toBe(1)
            expect(i.reference).toBeTruthy()
          }
        }
      }
    }
  })

  it('ignores facts for other unit types', () => {
    const review = unitReviewFor('plow-truck', allFacts.filter(f => !f.unit_types.includes('plow-truck')), [])
    expect(review.factCount).toBe(0)
    expect(review.groups.map(g => g.key)).toEqual(['parts', 'recalls'])
  })
})
