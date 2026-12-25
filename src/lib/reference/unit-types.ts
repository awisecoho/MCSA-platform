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
  /** Keys into PUBLIC_SOURCES: public lookups and standards for this unit type. */
  sources?: PublicSourceKey[]
}

export interface PublicSource {
  label: string
  url: string
  /** One line on what the page gives an appraiser. */
  note: string
}

/**
 * Public lookups and standards, read on 2026-12-24. Each link goes to the
 * agency's or publisher's own page. Check a link still works before adding it
 * to another unit type.
 */
export const PUBLIC_SOURCES = {
  nhtsaRecalls: { label: 'NHTSA recall lookup', url: 'https://www.nhtsa.gov/recalls', note: 'Unrepaired safety recalls by VIN, for the last 15 years and the makers NHTSA lists.' },
  vinDecoder: { label: 'NHTSA VIN decoder', url: 'https://vpic.nhtsa.dot.gov/decoder/', note: 'What a 17-character VIN says about the vehicle as built.' },
  nmvtisInsurers: { label: 'NMVTIS reporting for insurers', url: 'https://vehiclehistory.bja.ojp.gov/nmvtis_insurance', note: 'Monthly junk and salvage reporting for automobiles up to five model years old.' },
  ehvGuidance: { label: 'NHTSA guidance for damaged EVs and hybrids', url: 'https://www.nhtsa.gov/sites/nhtsa.dot.gov/files/811576-interimguidehev-hv-batt_towing-recovery-storage-v2.pdf', note: 'Storage distance and warning signs for a damaged high-voltage battery (DOT HS 811 576).' },
  driverAssist: { label: 'NHTSA driver assistance technologies', url: 'https://www.nhtsa.gov/vehicle-safety/driver-assistance-technologies', note: 'What each driver assistance feature does and which sensors it uses.' },
  fmcsaSafer: { label: 'FMCSA SAFER', url: 'https://safer.fmcsa.dot.gov/', note: 'Carrier Company Snapshot and other FMCSA searches.' },
  inspectionRecords: { label: '49 CFR 396.21', url: 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-III/subchapter-B/part-396/section-396.21', note: 'Carriers keep each annual inspection report for 14 months.' },
  passengerCarrierRecords: { label: 'FMCSA Part 396 for passenger carriers', url: 'https://www.fmcsa.dot.gov/safety/passenger-safety/inspection-repair-and-maintenance-motor-carriers-passengers-part-396', note: 'Records a carrier keeps for each bus, including emergency exit tests.' },
  ftaUsefulLife: { label: 'FTA useful life benchmarks', url: 'https://www.transit.dot.gov/sites/fta.dot.gov/files/2021-11/TAM-ULB-CheatSheet.pdf', note: 'Default useful life in years for buses, cutaways and vans.' },
  vehicleDefinitions: { label: '49 CFR 571.3 definitions', url: 'https://www.govinfo.gov/content/pkg/CFR-2022-title49-vol6/pdf/CFR-2022-title49-vol6-sec571-3.pdf', note: 'Federal definitions of bus, school bus and motor home (2022 edition).' },
  rvia: { label: 'RV Industry Association: what is an RV', url: 'https://rvia.org/advocacy/policies/what-rv', note: 'RV types, the standards they are built to and the RVIA seal.' },
  nfpa1900: { label: 'NFPA 1900: what changed', url: 'https://fireapparatusmagazine.com/fire-apparatus/nfpa-1900-whats-new-and-why', note: 'The 2024 standard that combined NFPA 1901, 1906, 414 and 1917.' },
  nfpa1910: { label: 'NFPA 1910:2024 listing', url: 'https://webstore.ansi.org/standards/nfpa/nfpa19102024', note: 'The standard for inspecting, testing and retiring in-service apparatus.' },
  caasGvs: { label: 'CAAS Ground Vehicle Standard v3.0', url: 'https://www.frazerbilt.com/wp-content/uploads/2025/07/CAAS_GVS_V3_Final_07_01_2022_2.pdf', note: 'Ambulance types and the builder label (copy hosted by an ambulance builder).' },
  snowPlowManual: { label: 'TxDOT snow plow checks', url: 'https://www.txdot.gov/manuals/mnt/sic/equipment_maintenance/snow_plow-i1000811.html', note: 'Pre-storm and post-storm checks for a plow.' },
  sweeperTypes: { label: 'Minnesota street sweeper types', url: 'https://stormwater.pca.state.mn.us/key_functionality_limitations_and_examples_of_street_sweeping_equipment', note: 'Mechanical broom, vacuum and regenerative air sweepers compared.' },
  refuseHazards: { label: 'OSHA refuse truck crushing hazards', url: 'https://obis.osha.gov/dts/shib/shib120903.html', note: 'Container and rear-loader hazards, and the parts to inspect.' },
  aerialDevices: { label: 'OSHA 29 CFR 1910.67', url: 'https://www.ecfr.gov/current/title-29/subtitle-B/chapter-XVII/part-1910/subpart-F/section-1910.67', note: 'Rules for vehicle-mounted aerial devices, including insulated ones.' },
  nerTheft: { label: 'NER theft report', url: 'https://www.ner.net/solutions/report-a-theft/', note: 'Heavy equipment theft reports by PIN.' },
} satisfies Record<string, PublicSource>

export type PublicSourceKey = keyof typeof PUBLIC_SOURCES

/** Lookups that apply to every unit type with a VIN. */
export const GENERAL_SOURCES: PublicSourceKey[] = ['vinDecoder', 'nhtsaRecalls']

/** Public sources for a unit type: its own first, then the general ones. */
export function sourcesFor(type: UnitType): PublicSource[] {
  const own = type.sources ?? []
  const general = type.category === 'heavy-equipment' ? [] : GENERAL_SOURCES.filter(k => !own.includes(k))
  return [...own, ...general].map(k => PUBLIC_SOURCES[k])
}

const MUNICIPAL_FLEET_COURSE = 'mcsa-110-municipal-fleet'

export const UNIT_TYPES: UnitType[] = [
  { slug: 'plow-truck', label: 'Plow truck', category: 'municipal-equipment', terms: ['plow truck', 'snow plow', 'snowplow', 'plow', 'salt truck', 'spreader truck', 'sander'], courses: [MUNICIPAL_FLEET_COURSE], sources: ['snowPlowManual'] },
  { slug: 'dump-truck', label: 'Dump truck', category: 'municipal-equipment', terms: ['dump truck', 'dump body', 'dump'], courses: [MUNICIPAL_FLEET_COURSE] },
  { slug: 'street-sweeper', label: 'Street sweeper', category: 'municipal-equipment', terms: ['street sweeper', 'sweeper', 'road sweeper'], courses: [MUNICIPAL_FLEET_COURSE], sources: ['sweeperTypes'] },
  { slug: 'refuse-truck', label: 'Garbage or refuse truck', category: 'municipal-equipment', terms: ['garbage truck', 'refuse truck', 'sanitation truck', 'trash truck', 'packer truck', 'recycling truck'], courses: [MUNICIPAL_FLEET_COURSE], sources: ['refuseHazards'] },
  { slug: 'bucket-truck', label: 'Bucket or boom truck', category: 'municipal-equipment', terms: ['bucket truck', 'boom truck', 'aerial lift truck', 'cherry picker', 'aerial device'], courses: [MUNICIPAL_FLEET_COURSE], sources: ['aerialDevices'] },
  { slug: 'sewer-truck', label: 'Sewer or vacuum truck', category: 'municipal-equipment', terms: ['sewer truck', 'vacuum truck', 'vac truck', 'jetter truck', 'sewer jetter'], courses: [MUNICIPAL_FLEET_COURSE] },
  { slug: 'fire-engine', label: 'Fire engine (pumper)', category: 'fire-apparatus', terms: ['fire engine', 'fire truck', 'pumper', 'engine'], courses: ['mcsa-109-fire-apparatus'], sources: ['nfpa1900', 'nfpa1910'] },
  { slug: 'ladder-truck', label: 'Aerial ladder or platform truck', category: 'fire-apparatus', terms: ['ladder truck', 'aerial ladder', 'tower ladder', 'platform truck', 'tiller', 'quint', 'aerial'], courses: ['mcsa-109-fire-apparatus'], sources: ['nfpa1900', 'nfpa1910'] },
  { slug: 'water-tender', label: 'Water tender or tanker', category: 'fire-apparatus', terms: ['water tender', 'tender', 'water tanker', 'fire tanker'], courses: ['mcsa-109-fire-apparatus'], sources: ['nfpa1900', 'nfpa1910'] },
  { slug: 'rescue-truck', label: 'Heavy rescue truck', category: 'fire-apparatus', terms: ['rescue truck', 'heavy rescue'], courses: ['mcsa-109-fire-apparatus'], sources: ['nfpa1900', 'nfpa1910'] },
  { slug: 'police-car', label: 'Police patrol car or SUV', category: 'emergency-first-responder', terms: ['police car', 'patrol car', 'police interceptor', 'interceptor', 'cruiser', 'squad car', 'police suv', 'patrol vehicle', 'k9 unit', 'police'], courses: ['mcsa-107-police-vehicles'], sources: ['driverAssist'] },
  { slug: 'ambulance', label: 'Ambulance', category: 'emergency-first-responder', terms: ['ambulance', 'ems', 'medic unit', 'type i ambulance', 'type ii ambulance', 'type iii ambulance'], courses: ['mcsa-108-ambulance'], sources: ['caasGvs', 'nfpa1900'] },
  { slug: 'passenger-car', label: 'Car, SUV or pickup', category: 'passenger-auto', terms: ['car', 'sedan', 'suv', 'minivan', 'crossover', 'passenger car', 'pickup', 'pickup truck', 'light truck', 'van'], courses: [], sources: ['driverAssist', 'nmvtisInsurers'] },
  { slug: 'electric-vehicle', label: 'Electric or hybrid vehicle', category: 'electric-vehicles', terms: ['electric vehicle', 'ev', 'hybrid', 'plug-in hybrid', 'battery electric'], courses: [], sources: ['ehvGuidance', 'nmvtisInsurers'] },
  { slug: 'tractor-trailer', label: 'Truck tractor (semi)', category: 'over-the-road-trucks', terms: ['tractor trailer', 'semi', 'semi truck', 'semi tractor', 'truck tractor', '18 wheeler', 'big rig', 'day cab', 'sleeper cab', 'commercial truck'], courses: [], sources: ['fmcsaSafer', 'inspectionRecords'] },
  { slug: 'trailer', label: 'Semi-trailer (van, reefer or flatbed)', category: 'over-the-road-trucks', terms: ['trailer', 'semi trailer', 'semitrailer', 'dry van', 'van trailer', 'reefer', 'reefer trailer', 'refrigerated trailer', 'flatbed', 'flatbed trailer', 'step deck', 'drop deck', 'lowboy'], courses: [], sources: ['fmcsaSafer', 'inspectionRecords'] },
  { slug: 'straight-truck', label: 'Straight truck or box truck', category: 'over-the-road-trucks', terms: ['straight truck', 'box truck', 'box van', 'cube van', 'van body', 'truck body', 'dry freight body', 'reefer truck', 'refrigerated truck', 'delivery truck', 'moving truck'], courses: [], sources: ['fmcsaSafer', 'inspectionRecords'] },
  { slug: 'rv', label: 'RV or motorhome', category: 'recreational-vehicles', terms: ['rv', 'motorhome', 'motor home', 'camper', 'travel trailer', 'fifth wheel'], courses: [], sources: ['rvia', 'vehicleDefinitions'] },
  { slug: 'transit-bus', label: 'Transit bus', category: 'buses', terms: ['bus', 'transit bus', 'city bus', 'coach', 'shuttle bus', 'paratransit'], courses: [], sources: ['ftaUsefulLife', 'passengerCarrierRecords', 'vehicleDefinitions'] },
  { slug: 'school-bus', label: 'School bus', category: 'school-buses', terms: ['school bus'], courses: [], sources: ['vehicleDefinitions'] },
  { slug: 'heavy-equipment', label: 'Loader, backhoe or other heavy equipment', category: 'heavy-equipment', terms: ['loader', 'wheel loader', 'backhoe', 'excavator', 'grader', 'motor grader', 'bulldozer', 'dozer', 'skid steer', 'roller', 'forklift', 'heavy equipment'], courses: [], sources: ['nerTheft'] },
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
