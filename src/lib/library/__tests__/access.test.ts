import { describe, it, expect, vi } from 'vitest'

vi.mock('@clerk/nextjs/server', () => ({ auth: vi.fn(), currentUser: vi.fn() }))

import { buildAccess, libraryAccess, isStaffMetadata } from '@/lib/auth'

describe('library access', () => {
  it('admin can do everything', () => {
    expect(buildAccess('u1', 'admin').library).toEqual({
      canView: true, canEdit: true, canSubmit: true, canPublish: true, canDelete: true,
    })
  })

  it('staff member can write and submit but not publish or delete', () => {
    expect(buildAccess('u2', 'member', true).library).toEqual({
      canView: true, canEdit: true, canSubmit: true, canPublish: false, canDelete: false,
    })
  })

  it('staff tester gets the same team access', () => {
    expect(buildAccess('u3', 'tester', true).library.canEdit).toBe(true)
  })

  it.each(['member', 'tester'] as const)('%s without staff flag has no library access', (role) => {
    expect(buildAccess('u4', role).library).toEqual(libraryAccess(false, false))
  })

  it('public has no library access even if flagged', () => {
    expect(buildAccess('u5', 'public', true).library.canView).toBe(false)
  })

  it('reads the staff flag as a boolean or "true" string only', () => {
    expect(isStaffMetadata({ staff: true })).toBe(true)
    expect(isStaffMetadata({ staff: 'true' })).toBe(true)
    expect(isStaffMetadata({ staff: 'yes' })).toBe(false)
    expect(isStaffMetadata({})).toBe(false)
    expect(isStaffMetadata(undefined)).toBe(false)
  })
})
