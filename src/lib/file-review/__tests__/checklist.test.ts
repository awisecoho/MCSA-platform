import { describe, it, expect } from 'vitest'
import { checklistFor, COMMON_ITEMS, TYPE_ITEMS, GROUP_ORDER, VEHICLE_TYPES } from '../checklist'

describe('file review checklist', () => {
  it('always includes the common checks', () => {
    const ids = checklistFor('passenger-auto').flatMap(g => g.items.map(i => i.id))
    for (const c of COMMON_ITEMS) expect(ids).toContain(c.id)
    expect(ids).toContain('adas')
  })

  it('has unique ids within each vehicle type', () => {
    for (const v of VEHICLE_TYPES) {
      const ids = checklistFor(v.slug).flatMap(g => g.items.map(i => i.id))
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('uses only known groups and categories', () => {
    for (const [cat, items] of Object.entries(TYPE_ITEMS)) {
      expect(VEHICLE_TYPES.map(v => v.slug)).toContain(cat)
      for (const i of items) expect(GROUP_ORDER).toContain(i.group)
    }
  })

  it('falls back to the common checks for an unknown type', () => {
    expect(checklistFor('nope').flatMap(g => g.items).length).toBe(COMMON_ITEMS.length)
  })
})
