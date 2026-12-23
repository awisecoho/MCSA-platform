import { describe, it, expect } from 'vitest'
import { createItemSchema, updateItemSchema, statusChangeSchema } from '../schemas'

const valid = { title: 'ACV worksheet', item_type: 'tool', category: 'total-loss-valuation' }

describe('schemas', () => {
  it('accepts a minimal item and fills defaults', () => {
    const r = createItemSchema.parse(valid)
    expect(r.jurisdiction).toBe('ALL')
    expect(r.tags).toEqual([])
    expect(r.body_md).toBe('')
  })

  it('rejects unknown types, categories and states', () => {
    expect(createItemSchema.safeParse({ ...valid, item_type: 'video' }).success).toBe(false)
    expect(createItemSchema.safeParse({ ...valid, category: 'misc' }).success).toBe(false)
    expect(createItemSchema.safeParse({ ...valid, jurisdiction: 'OH' }).success).toBe(false)
  })

  it('accepts the vehicle categories and keeps old categories valid for existing drafts', () => {
    expect(createItemSchema.safeParse({ ...valid, category: 'fire-apparatus' }).success).toBe(true)
    expect(createItemSchema.safeParse({ ...valid, category: 'heavy-equipment' }).success).toBe(true)
    expect(updateItemSchema.safeParse({ base_version: 1, category: 'municipal-claims-process' }).success).toBe(true)
  })

  it('rejects missing or tiny titles', () => {
    expect(createItemSchema.safeParse({ ...valid, title: '' }).success).toBe(false)
    expect(createItemSchema.safeParse({ ...valid, title: 'ab' }).success).toBe(false)
  })

  it('normalizes and limits tags', () => {
    expect(createItemSchema.parse({ ...valid, tags: ['  Police ', 'PA'] }).tags).toEqual(['police', 'pa'])
    expect(createItemSchema.safeParse({ ...valid, tags: ['x'.repeat(41)] }).success).toBe(false)
    expect(createItemSchema.safeParse({ ...valid, tags: Array(21).fill('a') }).success).toBe(false)
    expect(createItemSchema.safeParse({ ...valid, tags: ['<script>'] }).success).toBe(false)
  })

  it('requires base_version on update', () => {
    expect(updateItemSchema.safeParse({ title: 'New title' }).success).toBe(false)
    expect(updateItemSchema.safeParse({ base_version: 2, title: 'New title' }).success).toBe(true)
  })

  it('only allows known workflow actions', () => {
    expect(statusChangeSchema.safeParse({ action: 'publish' }).success).toBe(true)
    expect(statusChangeSchema.safeParse({ action: 'delete' }).success).toBe(false)
  })
})
