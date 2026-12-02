import { describe, it, expect } from 'vitest'
import { transition, availableActions, WorkflowError } from '../workflow'
import { libraryAccess } from '@/lib/auth'

const admin = libraryAccess(true, false)
const staff = libraryAccess(false, true)
const none = libraryAccess(false, false)

function err(fn: () => unknown): WorkflowError {
  try { fn() } catch (e) { return e as WorkflowError }
  throw new Error('expected a WorkflowError')
}

describe('workflow transitions', () => {
  it('staff and admin can submit a draft', () => {
    expect(transition('draft', 'submit', staff)).toBe('in_review')
    expect(transition('draft', 'submit', admin)).toBe('in_review')
  })

  it('only admin can publish', () => {
    expect(transition('in_review', 'publish', admin)).toBe('published')
    expect(err(() => transition('in_review', 'publish', staff)).status).toBe(403)
  })

  it('send back needs admin and a note', () => {
    expect(transition('in_review', 'send_back', admin, 'Add photos')).toBe('draft')
    expect(err(() => transition('in_review', 'send_back', admin, '  ')).status).toBe(400)
    expect(err(() => transition('in_review', 'send_back', staff, 'x')).status).toBe(403)
  })

  it('archive and restore are admin only', () => {
    expect(transition('published', 'archive', admin)).toBe('archived')
    expect(transition('archived', 'restore_draft', admin)).toBe('draft')
    expect(err(() => transition('published', 'archive', staff)).status).toBe(403)
  })

  it('rejects actions from the wrong status with 409', () => {
    expect(err(() => transition('published', 'submit', admin)).status).toBe(409)
    expect(err(() => transition('draft', 'publish', admin)).status).toBe(409)
    expect(err(() => transition('draft', 'archive', admin)).status).toBe(409)
  })

  it('users without access can do nothing', () => {
    expect(err(() => transition('draft', 'submit', none)).status).toBe(403)
  })

  it('lists available actions for buttons', () => {
    expect(availableActions('draft', staff)).toEqual(['submit'])
    expect(availableActions('in_review', staff)).toEqual([])
    expect(availableActions('in_review', admin)).toEqual(['publish', 'send_back'])
    expect(availableActions('published', admin)).toEqual(['archive'])
  })
})
