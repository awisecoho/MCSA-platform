/**
 * Content Library types — mirror migrations/0002_content_library.sql.
 */

export const ITEM_TYPES = ['module', 'guide', 'template', 'checklist', 'form', 'tool', 'reference'] as const
export type ItemType = (typeof ITEM_TYPES)[number]

export const ITEM_STATUSES = ['draft', 'in_review', 'published', 'archived'] as const
export type ItemStatus = (typeof ITEM_STATUSES)[number]

export const VISIBILITIES = ['staff', 'member', 'public'] as const
export type Visibility = (typeof VISIBILITIES)[number]

export interface LibraryItem {
  id: string
  slug: string
  title: string
  summary: string | null
  item_type: ItemType
  category: string
  jurisdiction: string
  tags: string[]
  status: ItemStatus
  visibility: Visibility
  owner_clerk_id: string
  current_version_id: string | null
  review_note: string | null
  created_at: string
  updated_at: string
  submitted_at: string | null
  published_at: string | null
}

/** Row shape returned by list queries (joined with the current version number). */
export interface LibraryItemSummary extends LibraryItem {
  version_number: number | null
  file_count: number
}

export interface LibraryVersion {
  id: string
  item_id: string
  version_number: number
  body_md: string
  change_note: string | null
  created_by: string
  created_at: string
}

export interface LibraryFile {
  id: string
  item_id: string
  version_id: string | null
  storage_key: string
  filename: string
  mime_type: string
  size_bytes: number
  uploaded_by: string
  created_at: string
}

export interface LibraryItemDetail {
  item: LibraryItem
  version: LibraryVersion | null
  files: LibraryFile[]
}
