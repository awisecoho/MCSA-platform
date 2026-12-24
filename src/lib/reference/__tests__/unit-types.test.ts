import { describe, it, expect } from 'vitest'
import { normalizeQuery, searchUnitTypes, mentionsUnitType, unitTypeBySlug, UNIT_TYPES, GENERAL_COURSES } from '../unit-types'
import { LIBRARY_CATEGORIES } from '@/lib/library/categories'

const slugs = (q: string) => searchUnitTypes(q).map(t => t.slug)

describe('unit type search', () => {
  it('normalizes what people type', () => {
    expect(normalizeQuery('  Plow-Trucks! ')).toBe('plow truck')
    expect(normalizeQuery('Buses')).toBe('bus')
    expect(normalizeQuery('school buses')).toBe('school bus')
    expect(normalizeQuery('glass')).toBe('glass')
    expect(normalizeQuery('glasses')).toBe('glass')
  })

  it('finds a plow truck by its names', () => {
    expect(slugs('plow truck')).toEqual(['plow-truck'])
    expect(slugs('Snow plows')).toEqual(['plow-truck'])
    expect(slugs('plo')).toEqual(['plow-truck'])
  })

  it('picks the clear match inside a longer search', () => {
    expect(slugs('2019 international plow truck with wing')).toEqual(['plow-truck'])
    expect(slugs('school bus')).toEqual(['school-bus'])
  })

  it('lists choices for a vague search', () => {
    const found = slugs('truck')
    expect(found.length).toBeGreaterThan(3)
    expect(found).toContain('plow-truck')
    expect(found).toContain('fire-engine')
  })

  it('returns nothing for an empty or unknown search', () => {
    expect(slugs('')).toEqual([])
    expect(slugs('zeppelin')).toEqual([])
  })

  it('uses only real categories and unique slugs', () => {
    const cats = LIBRARY_CATEGORIES.map(c => c.slug as string)
    for (const t of UNIT_TYPES) expect(cats).toContain(t.category)
    expect(new Set(UNIT_TYPES.map(t => t.slug)).size).toBe(UNIT_TYPES.length)
    expect(GENERAL_COURSES.length).toBeGreaterThan(0)
  })

  it('spots entries that name the unit type', () => {
    const plow = unitTypeBySlug('plow-truck')!
    expect(mentionsUnitType({ title: 'Snow plow hitch damage', tags: [] }, plow)).toBe(true)
    expect(mentionsUnitType({ title: 'Brake check', tags: ['plow truck'] }, plow)).toBe(true)
    expect(mentionsUnitType({ title: 'Ladder truck brakes', tags: [] }, plow)).toBe(false)
  })
})
