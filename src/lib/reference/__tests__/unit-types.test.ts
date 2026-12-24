import { describe, it, expect } from 'vitest'
import { normalizeQuery, searchUnitTypes, mentionsUnitType, unitTypeBySlug, sourcesFor, UNIT_TYPES, GENERAL_COURSES, PUBLIC_SOURCES } from '../unit-types'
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

describe('public lookups and standards', () => {
  it('only links to https pages', () => {
    for (const s of Object.values(PUBLIC_SOURCES)) {
      expect(s.url.startsWith('https://')).toBe(true)
      expect(s.label.length).toBeGreaterThan(0)
      expect(s.note.length).toBeGreaterThan(0)
    }
  })

  it('lists a unit type\'s own sources first, then the VIN lookups', () => {
    const labels = sourcesFor(unitTypeBySlug('plow-truck')!).map(s => s.label)
    expect(labels[0]).toBe(PUBLIC_SOURCES.snowPlowManual.label)
    expect(labels).toContain(PUBLIC_SOURCES.vinDecoder.label)
  })

  it('leaves VIN lookups off heavy equipment, which uses a PIN', () => {
    const labels = sourcesFor(unitTypeBySlug('heavy-equipment')!).map(s => s.label)
    expect(labels).toEqual([PUBLIC_SOURCES.nerTheft.label])
  })

  it('never lists the same page twice for a unit type', () => {
    for (const t of UNIT_TYPES) {
      const urls = sourcesFor(t).map(s => s.url)
      expect(new Set(urls).size).toBe(urls.length)
    }
  })
})
