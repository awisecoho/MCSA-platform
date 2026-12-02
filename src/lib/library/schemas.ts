import { z } from 'zod'
import { ITEM_TYPES, ITEM_STATUSES } from '@/types/library'
import { CATEGORY_SLUGS, JURISDICTION_CODES } from './categories'
import { WORKFLOW_ACTIONS } from './workflow'

const tag = z.string().trim().toLowerCase().min(1).max(40).regex(/^[a-z0-9][a-z0-9 \-]*$/, 'Tags use letters, numbers, spaces and hyphens')

export const createItemSchema = z.object({
  title: z.string().trim().min(3, 'Title is too short').max(200),
  summary: z.string().trim().max(1000).optional().nullable(),
  item_type: z.enum(ITEM_TYPES),
  category: z.enum(CATEGORY_SLUGS),
  jurisdiction: z.enum(JURISDICTION_CODES).default('ALL'),
  tags: z.array(tag).max(20).default([]),
  body_md: z.string().max(200_000).default(''),
  change_note: z.string().trim().max(500).optional().nullable(),
})
export type CreateItemInput = z.infer<typeof createItemSchema>

export const updateItemSchema = z.object({
  /** Version the editor loaded; a mismatch means someone else saved first (409). */
  base_version: z.number().int().positive(),
  title: z.string().trim().min(3).max(200).optional(),
  summary: z.string().trim().max(1000).optional().nullable(),
  item_type: z.enum(ITEM_TYPES).optional(),
  category: z.enum(CATEGORY_SLUGS).optional(),
  jurisdiction: z.enum(JURISDICTION_CODES).optional(),
  tags: z.array(tag).max(20).optional(),
  body_md: z.string().max(200_000).optional(),
  change_note: z.string().trim().max(500).optional().nullable(),
})
export type UpdateItemInput = z.infer<typeof updateItemSchema>

export const statusChangeSchema = z.object({
  action: z.enum(WORKFLOW_ACTIONS),
  note: z.string().trim().max(1000).optional().nullable(),
})

export const listQuerySchema = z.object({
  q: z.string().trim().max(200).optional(),
  type: z.enum(ITEM_TYPES).optional(),
  category: z.enum(CATEGORY_SLUGS).optional(),
  status: z.enum(ITEM_STATUSES).optional(),
  jurisdiction: z.enum(JURISDICTION_CODES).optional(),
  tag: z.string().trim().toLowerCase().max(40).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
})

export const staffToggleSchema = z.object({
  staff: z.boolean(),
})

/** First human-readable message from a zod error. */
export function firstIssue(err: z.ZodError): string {
  const i = err.issues[0]
  return i ? `${i.path.join('.') || 'input'}: ${i.message}` : 'Invalid input'
}
