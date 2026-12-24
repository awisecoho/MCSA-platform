/**
 * Builder and model facts per unit type: where tags and plates are, build
 * specs, components, required tests, handling and recalls. Each fact names
 * the public source it came from and the date it was checked. The draft
 * facts live in content/unit-facts/facts.json; the published ones live in
 * the mcsa_unit_facts table (migration 0005).
 */
import { UNIT_TYPES } from './unit-types'

export const FACT_KINDS = ['tag_location', 'build_spec', 'component', 'testing', 'handling', 'recall'] as const
export type FactKind = (typeof FACT_KINDS)[number]

export const FACT_KIND_LABELS: Record<FactKind, string> = {
  tag_location: 'Tags, plates and labels',
  build_spec: 'Build specs',
  component: 'Components',
  testing: 'Required checks and tests',
  handling: 'Handling and storage',
  recall: 'Recalls',
}

export interface UnitFact {
  slug: string
  unit_types: string[]
  builder: string | null
  model: string | null
  model_years: string | null
  kind: FactKind
  fact: string
  source_label: string
  source_url: string
  source_date: string | null
  /** YYYY-MM-DD, the day someone read the source and checked the fact. */
  checked_on: string
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const SLUG = /^[a-z0-9][a-z0-9-]{1,80}$/

/** Problems with one fact, empty when it is fit to load. Mirrors the table's checks. */
export function factProblems(f: UnitFact, knownTypes: string[] = UNIT_TYPES.map(t => t.slug)): string[] {
  const out: string[] = []
  if (!SLUG.test(f.slug)) out.push('slug')
  if (!Array.isArray(f.unit_types) || f.unit_types.length === 0) out.push('no unit type')
  for (const t of f.unit_types ?? []) if (!knownTypes.includes(t)) out.push(`unknown unit type ${t}`)
  if (!(FACT_KINDS as readonly string[]).includes(f.kind)) out.push(`kind ${f.kind}`)
  if (!f.fact || f.fact.length < 10 || f.fact.length > 1000) out.push('fact length')
  if (!f.source_label || f.source_label.length < 3) out.push('source label')
  if (!/^https:\/\/[^\s]+$/.test(f.source_url ?? '')) out.push('source url')
  if (!ISO_DATE.test(f.checked_on ?? '') || Number.isNaN(Date.parse(f.checked_on))) out.push('checked date')
  if (f.model && !f.builder) out.push('model without builder')
  return out
}

export interface FactGroup {
  /** "General" for facts that apply to every builder, else the builder and model. */
  heading: string
  builder: string | null
  facts: UnitFact[]
}

function kindOrder(k: FactKind): number {
  return FACT_KINDS.indexOf(k)
}

/** Facts for one unit type: general facts first, then each builder in name order. */
export function groupFacts(facts: UnitFact[], unitType: string): FactGroup[] {
  const mine = facts.filter(f => f.unit_types.includes(unitType))
  const byKey = new Map<string, FactGroup>()
  for (const f of mine) {
    const key = f.builder ? f.builder.toLowerCase() : ''
    if (!byKey.has(key)) byKey.set(key, { heading: f.builder ?? 'Every builder', builder: f.builder, facts: [] })
    byKey.get(key)!.facts.push(f)
  }
  for (const g of byKey.values()) {
    g.facts.sort((a, b) => kindOrder(a.kind) - kindOrder(b.kind) || (a.model ?? '').localeCompare(b.model ?? ''))
  }
  return [...byKey.values()].sort((a, b) =>
    a.builder === null ? -1 : b.builder === null ? 1 : a.builder.localeCompare(b.builder),
  )
}

/** Builder names in the facts, for each unit type, so a search like "demers" finds ambulances. */
export function buildersByUnitType(facts: UnitFact[]): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const f of facts) {
    if (!f.builder) continue
    for (const t of f.unit_types) {
      out[t] ??= []
      if (!out[t].includes(f.builder)) out[t].push(f.builder)
    }
  }
  return out
}

/** "Ford Police Interceptor Utility, 2025" style line for a fact's builder and model. */
export function modelLine(f: Pick<UnitFact, 'model' | 'model_years'>): string | null {
  const parts = [f.model, f.model_years].filter(Boolean)
  return parts.length ? parts.join(', ') : null
}

/** Today's date in New York as YYYY-MM-DD, for the review stamp. */
export function reviewDateToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

/** The unit types with each builder named in the facts added to their search terms. */
export function withBuilderTerms<T extends { slug: string; terms: string[] }>(types: T[], facts: UnitFact[]): T[] {
  const builders = buildersByUnitType(facts)
  return types.map(t => {
    const extra = (builders[t.slug] ?? []).map(b => b.toLowerCase()).filter(b => !t.terms.includes(b))
    return extra.length ? { ...t, terms: [...t.terms, ...extra] } : t
  })
}
