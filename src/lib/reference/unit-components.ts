/**
 * The parts of each unit type and the makers of each part, with a public
 * document from each maker: owner's manuals, parts lists, spec guides, body
 * builder books and service bulletins. The draft rows live in
 * content/unit-components/components.json; the published ones live in the
 * mcsa_unit_components table (migration 0006). Makers are listed by name,
 * not ranked: no public source ranks them by market share.
 */
import { UNIT_TYPES } from './unit-types'

/** The parts an appraiser looks at on each unit type, in the order they are usually inspected. */
export const COMPONENTS_BY_UNIT_TYPE: Record<string, string[]> = {
  'plow-truck': ['Chassis', 'Front plow', 'Wing plow', 'Underbody scraper', 'Tow plow', 'Dump body', 'Hoist', 'Spreader', 'Spreader controls', 'Liquid system', 'Hydraulics'],
  'dump-truck': ['Chassis', 'Dump body', 'Hoist', 'Tailgate', 'Tarp system', 'Hydraulics'],
  'street-sweeper': ['Chassis', 'Sweeper body', 'Brooms', 'Hopper', 'Vacuum system', 'Water system', 'Auxiliary engine'],
  'refuse-truck': ['Chassis', 'Packer body', 'Lift arm or cart tipper', 'Hydraulic pump and drive', 'Tailgate'],
  'bucket-truck': ['Chassis', 'Aerial device', 'Outriggers', 'Utility body', 'Hydraulics'],
  'sewer-truck': ['Chassis', 'Vacuum system', 'Water jetter', 'Debris body', 'Hose reel and boom'],
  'fire-engine': ['Custom cab and chassis', 'Body', 'Fire pump', 'Water tank', 'Foam system', 'Hose and equipment', 'SCBA', 'Turnout gear'],
  'ladder-truck': ['Custom cab and chassis', 'Aerial ladder or platform', 'Fire pump', 'Outriggers', 'Body', 'SCBA', 'Turnout gear'],
  'water-tender': ['Chassis', 'Water tank', 'Fire pump', 'Dump valve', 'Portable tank rack'],
  'rescue-truck': ['Chassis', 'Rescue body', 'Extrication tools', 'Generator and lighting', 'Air system', 'SCBA', 'Turnout gear'],
  'police-car': ['Police vehicle', 'Lights and siren', 'Console and mounts', 'Partition and prisoner seat', 'Push bumper'],
  ambulance: ['Chassis', 'Patient module', 'Cot and cot mount', 'Power load system', 'Electrical system'],
  'passenger-car': ['Vehicle', 'Airbags and restraints', 'Driver assistance sensors'],
  'electric-vehicle': ['Vehicle', 'High-voltage battery', 'Charging equipment', 'Emergency response guide'],
  'tractor-trailer': ['Chassis', 'Engine', 'Fifth wheel', 'Axles', 'Brakes', 'Suspension'],
  trailer: ['Trailer', 'Landing gear', 'Axles', 'Suspension', 'Brakes', 'Refrigeration unit'],
  'straight-truck': ['Chassis', 'Engine', 'Van body', 'Liftgate', 'Axles', 'Refrigeration unit'],
  rv: ['Motorhome chassis', 'Coach body', 'Slide-outs', 'Leveling system', 'Generator', 'Appliances'],
  'transit-bus': ['Bus', 'Engine and transmission', 'Doors', 'Wheelchair ramp', 'Fire suppression', 'HVAC'],
  'school-bus': ['Bus', 'Engine and transmission', 'Doors', 'Wheelchair lift', 'Seating'],
  'heavy-equipment': ['Machine', 'Attachments', 'Hydraulics', 'Undercarriage'],
}

export const RESOURCE_KINDS = ['manual', 'parts_catalog', 'spec_guide', 'body_builder', 'service_bulletin', 'price_list', 'product_page'] as const
export type ResourceKind = (typeof RESOURCE_KINDS)[number]

export const RESOURCE_KIND_LABELS: Record<ResourceKind, string> = {
  manual: 'Manual',
  parts_catalog: 'Parts catalog',
  spec_guide: 'Spec guide',
  body_builder: 'Body builder guide',
  service_bulletin: 'Service bulletin',
  price_list: 'Contract price list',
  product_page: 'Maker page',
}

export type SourceStatus = 'read' | 'found'

export interface UnitComponent {
  slug: string
  unit_types: string[]
  /** One of COMPONENTS_BY_UNIT_TYPE for every unit type the row is on. */
  component: string
  /** Null for a source that covers every maker, like an industry directory. */
  maker: string | null
  models: string | null
  resource_kind: ResourceKind
  title: string
  source_url: string
  source_date: string | null
  /** YYYY-MM-DD, the day the link was found or read. */
  checked_on: string
  /** 'read' when the document was opened and the note checked against it, 'found' when it was only found by search. */
  source_status: SourceStatus
  /** What the document gives an appraiser, written only from a document that was read. */
  note: string | null
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const SLUG = /^[a-z0-9][a-z0-9-]{1,80}$/

/** Problems with one row, empty when it is fit to load. Mirrors the table's checks. */
export function componentProblems(c: UnitComponent, knownTypes: string[] = UNIT_TYPES.map(t => t.slug)): string[] {
  const out: string[] = []
  if (!SLUG.test(c.slug)) out.push('slug')
  if (!Array.isArray(c.unit_types) || c.unit_types.length === 0) out.push('no unit type')
  for (const t of c.unit_types ?? []) {
    if (!knownTypes.includes(t)) out.push(`unknown unit type ${t}`)
    else if (!(COMPONENTS_BY_UNIT_TYPE[t] ?? []).includes(c.component)) out.push(`${c.component} is not a part of ${t}`)
  }
  if (!(RESOURCE_KINDS as readonly string[]).includes(c.resource_kind)) out.push(`kind ${c.resource_kind}`)
  if (!c.title || c.title.length < 3 || c.title.length > 200) out.push('title')
  if (!/^https:\/\/[^\s]+$/.test(c.source_url ?? '')) out.push('source url')
  if (!ISO_DATE.test(c.checked_on ?? '') || Number.isNaN(Date.parse(c.checked_on))) out.push('checked date')
  if (c.source_status !== 'read' && c.source_status !== 'found') out.push('source status')
  if (c.note !== null && (c.note.length < 10 || c.note.length > 600)) out.push('note length')
  if (c.models && !c.maker) out.push('models without maker')
  return out
}

export interface ComponentGroup {
  component: string
  makers: string[]
  rows: UnitComponent[]
}

/**
 * Rows for one unit type, grouped by component in inspection order. A
 * component with no rows still appears, so the page shows what is not
 * covered yet. Within a component, rows sort by maker, then read before found.
 */
export function groupComponents(rows: UnitComponent[], unitType: string): ComponentGroup[] {
  const parts = COMPONENTS_BY_UNIT_TYPE[unitType] ?? []
  const mine = rows.filter(r => r.unit_types.includes(unitType))
  return parts.map(component => {
    const here = mine
      .filter(r => r.component === component)
      .sort((a, b) => (a.maker ?? '').localeCompare(b.maker ?? '') || (a.source_status === b.source_status ? 0 : a.source_status === 'read' ? -1 : 1) || a.slug.localeCompare(b.slug))
    const makers = [...new Set(here.map(r => r.maker).filter((m): m is string => !!m))]
    return { component, makers, rows: here }
  })
}

/** Maker names for each unit type, so a search like "viking" finds plow trucks. */
export function makersByUnitType(rows: UnitComponent[]): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const r of rows) {
    if (!r.maker) continue
    for (const t of r.unit_types) {
      out[t] ??= []
      if (!out[t].includes(r.maker)) out[t].push(r.maker)
    }
  }
  return out
}

/** The unit types with each component maker added to their search terms. */
export function withMakerTerms<T extends { slug: string; terms: string[] }>(types: T[], rows: UnitComponent[]): T[] {
  const makers = makersByUnitType(rows)
  return types.map(t => {
    const extra = (makers[t.slug] ?? []).map(m => m.toLowerCase()).filter(m => !t.terms.includes(m))
    return extra.length ? { ...t, terms: [...t.terms, ...extra] } : t
  })
}

/** How many components of a unit type have at least one row, for the coverage line. */
export function coverage(rows: UnitComponent[], unitType: string): { covered: number; total: number } {
  const groups = groupComponents(rows, unitType)
  return { covered: groups.filter(g => g.rows.length > 0).length, total: groups.length }
}
