/**
 * Library categories. Kept in code, not the database, so the team can
 * rename or add categories with a one-line change.
 *
 * These are the ten vehicle categories from the MCSA Content Plan
 * (national reference library for appraisers).
 */
export const LIBRARY_CATEGORIES = [
  { slug: 'passenger-auto', label: 'Passenger auto' },
  { slug: 'electric-vehicles', label: 'Electric vehicles (special operations)' },
  { slug: 'over-the-road-trucks', label: 'Over-the-road trucks' },
  { slug: 'recreational-vehicles', label: 'Recreational vehicles' },
  { slug: 'fire-apparatus', label: 'Fire apparatus' },
  { slug: 'emergency-first-responder', label: 'Emergency and first-responder vehicles' },
  { slug: 'municipal-equipment', label: 'Municipal equipment (street sweepers and similar)' },
  { slug: 'buses', label: 'Buses' },
  { slug: 'school-buses', label: 'School buses' },
  { slug: 'heavy-equipment', label: 'Heavy equipment' },
] as const

/**
 * Categories from the earlier claims-process plan. Existing drafts may still
 * use them, so they stay valid for saving and display, but the editor and
 * filters no longer offer them for new entries.
 */
export const LEGACY_CATEGORIES = [
  { slug: 'vehicle-damage-appraisal', label: 'Vehicle damage appraisal (old category)' },
  { slug: 'total-loss-valuation', label: 'Total loss and valuation (old category)' },
  { slug: 'municipal-fleet-specialty', label: 'Municipal fleet and specialty vehicles (old category)' },
  { slug: 'municipal-claims-process', label: 'Municipal claims process (old category)' },
  { slug: 'liability-investigation', label: 'Liability and investigation (old category)' },
  { slug: 'subrogation-recovery', label: 'Subrogation and recovery (old category)' },
  { slug: 'reports-forms', label: 'Reports and forms (old category)' },
  { slug: 'training-modules', label: 'Training modules (old category)' },
] as const

export type CategorySlug =
  | (typeof LIBRARY_CATEGORIES)[number]['slug']
  | (typeof LEGACY_CATEGORIES)[number]['slug']

export const CATEGORY_SLUGS = [...LIBRARY_CATEGORIES, ...LEGACY_CATEGORIES].map(c => c.slug) as unknown as readonly [CategorySlug, ...CategorySlug[]]

export function isLegacyCategory(slug: string): boolean {
  return LEGACY_CATEGORIES.some(c => c.slug === slug)
}

export function categoryLabel(slug: string): string {
  return [...LIBRARY_CATEGORIES, ...LEGACY_CATEGORIES].find(c => c.slug === slug)?.label ?? slug
}

/**
 * Jurisdictions. The library is national, so new entries default to All
 * states; the state codes stay for entries that are truly state-specific.
 */
export const JURISDICTIONS = [
  { code: 'ALL', label: 'All states' },
  { code: 'PA', label: 'Pennsylvania' },
  { code: 'NY', label: 'New York' },
] as const

export const JURISDICTION_CODES = JURISDICTIONS.map(j => j.code) as unknown as readonly ['ALL', 'PA', 'NY']

export const ITEM_TYPE_LABELS: Record<string, string> = {
  module: 'Training module',
  guide: 'Guide',
  template: 'Template',
  checklist: 'Checklist',
  form: 'Form',
  tool: 'Tool',
  reference: 'Reference',
}

export const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  in_review: 'In review',
  published: 'Published',
  archived: 'Archived',
}
