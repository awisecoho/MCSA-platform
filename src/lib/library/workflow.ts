/**
 * Library workflow rules — the single place that decides which status
 * changes are allowed and who may make them.
 *
 *   draft ──submit──▶ in_review ──publish──▶ published ──archive──▶ archived
 *     ▲                  │                                             │
 *     └──send_back───────┘ (note required)                             │
 *     └────────────────────────────restore_draft───────────────────────┘
 */
import type { LibraryAccess } from '@/lib/auth'
import type { ItemStatus } from '@/types/library'

export const WORKFLOW_ACTIONS = ['submit', 'publish', 'send_back', 'archive', 'restore_draft'] as const
export type WorkflowAction = (typeof WORKFLOW_ACTIONS)[number]

interface Rule {
  from: ItemStatus[]
  to: ItemStatus
  permission: keyof LibraryAccess
  requiresNote?: boolean
}

const RULES: Record<WorkflowAction, Rule> = {
  submit:        { from: ['draft'],     to: 'in_review', permission: 'canSubmit' },
  publish:       { from: ['in_review'], to: 'published', permission: 'canPublish' },
  send_back:     { from: ['in_review'], to: 'draft',     permission: 'canPublish', requiresNote: true },
  archive:       { from: ['published'], to: 'archived',  permission: 'canPublish' },
  restore_draft: { from: ['archived'],  to: 'draft',     permission: 'canPublish' },
}

export class WorkflowError extends Error {
  constructor(message: string, public readonly status: 400 | 403 | 409) {
    super(message)
  }
}

/**
 * Returns the new status, or throws WorkflowError:
 *   403 if the user lacks the permission,
 *   409 if the item is not in a status the action can start from,
 *   400 if a required note is missing.
 */
export function transition(
  current: ItemStatus,
  action: WorkflowAction,
  access: LibraryAccess,
  note?: string | null,
): ItemStatus {
  const rule = RULES[action]
  if (!rule) throw new WorkflowError(`Unknown action: ${action}`, 400)
  if (!access[rule.permission]) throw new WorkflowError('You do not have permission to do that.', 403)
  if (!rule.from.includes(current)) {
    throw new WorkflowError(`Cannot ${action.replace('_', ' ')} an item that is ${current.replace('_', ' ')}.`, 409)
  }
  if (rule.requiresNote && !note?.trim()) throw new WorkflowError('A note is required.', 400)
  return rule.to
}

/** Actions the user can take on an item in its current status (for showing buttons). */
export function availableActions(current: ItemStatus, access: LibraryAccess): WorkflowAction[] {
  return WORKFLOW_ACTIONS.filter(a => RULES[a].from.includes(current) && access[RULES[a].permission])
}
