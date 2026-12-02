/**
 * Library categories. Kept in code, not the database, so the team can
 * rename or add categories with a one-line change.
 */
export const LIBRARY_CATEGORIES = [
  { slug: 'vehicle-damage-appraisal', label: 'Vehicle damage appraisal' },
  { slug: 'total-loss-valuation', label: 'Total loss and valuation' },
  { slug: 'municipal-fleet-specialty', label: 'Municipal fleet and specialty vehicles' },
  { slug: 'municipal-claims-process', label: 'Municipal claims process' },
  { slug: 'liability-investigation', label: 'Liability and investigation' },
  { slug: 'subrogation-recovery', label: 'Subrogation and recovery' },
  { slug: 'reports-forms', label: 'Reports and forms' },
  { slug: 'training-modules', label: 'Training modules' },
] as const

export type CategorySlug = (typeof LIBRARY_CATEGORIES)[number]['slug']

export const CATEGORY_SLUGS = LIBRARY_CATEGORIES.map(c => c.slug) as unknown as readonly [CategorySlug, ...CategorySlug[]]

export function categoryLabel(slug: string): string {
  return LIBRARY_CATEGORIES.find(c => c.slug === slug)?.label ?? slug
}

/** Jurisdictions in rollout order: Pennsylvania first, then New York. */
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
