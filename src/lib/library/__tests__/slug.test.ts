import { describe, it, expect } from 'vitest'
import { slugify, uniqueSlug } from '../slug'

describe('slugs', () => {
  it('makes URL-safe slugs', () => {
    expect(slugify('Photo Standards: Required Angles & VIN')).toBe('photo-standards-required-angles-and-vin')
    expect(slugify('  Café Über  ')).toBe('cafe-uber')
    expect(slugify('!!!')).toBe('item')
  })

  it('caps length without a trailing hyphen', () => {
    const s = slugify('a '.repeat(100))
    expect(s.length).toBeLessThanOrEqual(80)
    expect(s.endsWith('-')).toBe(false)
  })

  it('adds a numeric suffix for duplicates', () => {
    expect(uniqueSlug('acv-worksheet', [])).toBe('acv-worksheet')
    expect(uniqueSlug('acv-worksheet', ['acv-worksheet'])).toBe('acv-worksheet-2')
    expect(uniqueSlug('acv-worksheet', ['acv-worksheet', 'acv-worksheet-2'])).toBe('acv-worksheet-3')
  })
})
