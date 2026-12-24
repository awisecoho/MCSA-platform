/**
 * Unit types for the search on the home page. Each one points to a library
 * category and to the training courses that cover it. Edit this list to add
 * a unit type, another name for one, or a course.
 */
import { LIBRARY_CATEGORIES } from '@/lib/library/categories'

export interface UnitType {
  slug: string
  label: string
  /** Library category whose entries are this unit type's data sources. */
  category: (typeof LIBRARY_CATEGORIES)[number]['slug']
  /** Other names people type for it, lower case. */
  terms: string[]
  /** Course slugs that cover this unit type. */
  courses: string[]
}

const MUNICIPAL_FLEET_COURSE = 'mcsa-110-municipal-fleet'

export const UNIT_TYPES: UnitType[] = [
  { slug: 'plow-truck', label: 'Plow truck', category: 'municipal-equipment', terms: ['plow truck', 'snow plow', 'snowplow', 'plow', 'salt truck', 'spreader truck', 'sander'], courses: [MUNICIPAL_FLEET_COURSE] },
  { slug: 'dump-truck', label: 'Dump truck', category: 'municipal-equipment', terms: ['dump truck', 'dump body', 'dump'], courses: [MUNICIPAL_FLEET_COURSE] },
  { slug: 'street-sweeper', label: 'Street sweeper', category: 'municipal-equipment', terms: ['street sweeper', 'sweeper', 'road sweeper'], courses: [MUNICIPAL_FLEET_COURSE] },
  { slug: 'refuse-truck', label: 'Garbage or refuse truck', category: 'municipal-equipment', terms: ['garbage truck', 'refuse truck', 'sanitation truck', 'trash truck', 'packer truck', 'recycling truck'], courses: [MUNICIPAL_FLEET_COURSE] },
  { slug: 'bucket-truck', label: 'Bucket or boom truck', category: 'municipal-equipment', terms: ['bucket truck', 'boom truck', 'aerial lift truck', 'cherry picker', 'aerial device'], courses: [MUNICIPAL_FLEET_COURSE] },
  { slug: 'sewer-truck', label: 'Sewer or vacuum truck', category: 'municipal-equipment', terms: ['sewer truck', 'vacuum truck', 'vac truck', 'jetter truck', 'sewer jetter'], courses: [MUNICIPAL_FLEET_COURSE] },
  { slug: 'fire-engine', label: 'Fire engine (pumper)', category: 'fire-apparatus', terms: ['fire engine', 'fire truck', 'pumper', 'engine'], courses: ['mcsa-109-fire-apparatus'] },
  { slug: 'ladder-truck', label: 'Aerial ladder or platform truck', category: 'fire-apparatus', terms: ['ladder truck', 'aerial ladder', 'tower ladder', 'platform truck', 'tiller', 'quint', 'aerial'], courses: ['mcsa-109-fire-apparatus'] },
  { slug: 'water-tender', label: 'Water tender or tanker', category: 'fire-apparatus', terms: ['water tender', 'tender', 'water tanker', 'fire tanker'], courses: ['mcsa-109-fire-apparatus'] },
  { slug: 'rescue-truck', label: 'Heavy rescue truck', category: 'fire-apparatus', terms: ['rescue truck', 'heavy rescue'], courses: ['mcsa-109-fire-apparatus'] },
  { slug: 'police-car', label: 'Police patrol car or SUV', category: 'emergency-first-responder', terms: ['police car', 'patrol car', 'police interceptor', 'interceptor', 'cruiser', 'squad car', 'police suv', 'patrol vehicle', 'k9 unit', 'police'], courses: ['mcsa-107-police-vehicles'] },
  { slug: 'ambulance', label: 'Ambulance', category: 'emergency-first-responder', terms: ['ambulance', 'ems', 'medic unit', 'type i ambulance', 'type ii ambulance', 'type iii ambulance'], courses: ['mcsa-108-ambulance'] },
  { slug: 'passenger-car', label: 'Car, SUV or pickup', category: 'passenger-auto', terms: ['car', 'sedan', 'suv', 'minivan', 'crossover', 'passenger car', 'pickup', 'pickup truck', 'light truck', 'van'], courses: [] },
  { slug: 'electric-vehicle', label: 'Electric or hybrid vehicle', category: 'electric-vehicles', terms: ['electric vehicle', 'ev', 'hybrid', 'plug-in hybrid', 'battery electric'], courses: [] },
  { slug: 'tractor-trailer', label: 'Tractor-trailer or commercial truck', category: 'over-the-road-trucks', terms: ['tractor trailer', 'semi', 'semi truck', '18 wheeler', 'big rig', 'box truck', 'straight truck', 'commercial truck', 'trailer'], courses: [] },
  { slug: 'rv', label: 'RV or motorhome', category: 'recreational-vehicles', terms: ['rv', 'motorhome', 'motor home', 'camper', 'travel trailer', 'fifth wheel'], courses: [] },
  { slug: 'transit-bus', label: 'Transit bus', category: 'buses', terms: ['bus', 'transit bus', 'city bus', 'coach', 'shuttle bus', 'paratransit'], courses: [] },
  { slug: 'school-bus', label: 'School bus', category: 'school-buses', terms: ['school bus'], courses: [] },
  { slug: 'heavy-equipment', label: 'Loader, backhoe or other heavy equipment', category: 'heavy-equipment', terms: ['loader', 'wheel loader', 'backhoe', 'excavator', 'grader', 'motor grader', 'bulldozer', 'dozer', 'skid steer', 'roller', 'forklift', 'heavy equipment'], courses: [] },
]

/** Courses that apply to every unit type, shown under the unit's own courses. */
export const GENERAL_COURSES = ['mcsa-102-vehicle-classification', 'mcsa-103-documentation-standards', 'mcsa-105-valuation']

/** Simple English plurals: buses to bus, coaches to coach, trucks to truck. */
function singular(w: string): string {
  if (w.length > 4 && /(ses|xes|ches|shes)$/.test(w)) return w.slice(0, -2)
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1)
  return w
}

/** Lower case, punctuation to spaces, single spaces, simple plurals dropped. */
export function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map(singular)
    .join(' ')
}

const words = (s: string) => s.split(' ').filter(Boolean)

/** True when every word of `inner` appears, in order and whole, inside `outer`. */
function containsWords(outer: string, inner: string): boolean {
  return ` ${outer} `.includes(` ${inner} `)
}

/**
 * Unit types that match what someone typed, best first. An exact name scores
 * highest, then a name found inside the search, then a search that is the
 * start of a name ("plo" finds "plow truck").
 */
export function searchUnitTypes(input: string, types: UnitType[] = UNIT_TYPES): UnitType[] {
  const q = normalizeQuery(input)
  if (!q) return []
  const scored = types
    .map(t => {
      let score = 0
      for (const raw of [t.label, ...t.terms]) {
        const term = normalizeQuery(raw)
        if (term === q) score = Math.max(score, 100 + words(term).length)
        else if (containsWords(q, term)) score = Math.max(score, 50 + words(term).length)
        else if (q.length >= 3 && (term.startsWith(q) || containsWords(term, q))) score = Math.max(score, 10)
      }
      return { t, score }
    })
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
  if (scored.length === 0) return []
  const top = scored[0].score
  // A clear match stands alone; a vague search like "truck" lists the choices.
  return top >= 50 ? scored.filter(s => s.score === top).map(s => s.t) : scored.map(s => s.t)
}

export function unitTypeBySlug(slug: string): UnitType | undefined {
  return UNIT_TYPES.find(t => t.slug === slug)
}

/** True when an entry's title or tags mention one of the unit type's names. */
export function mentionsUnitType(entry: { title: string; tags: string[] }, type: UnitType): boolean {
  const title = normalizeQuery(entry.title)
  const tags = entry.tags.map(normalizeQuery)
  return [type.label, ...type.terms].map(normalizeQuery).some(term =>
    term.length >= 3 && (containsWords(title, term) || tags.includes(term)),
  )
}
