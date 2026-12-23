/**
 * Builds the reference library index from published entries. It runs on
 * every page load, so the index updates by itself when an entry is
 * published, edited or archived.
 */
import { LIBRARY_CATEGORIES, categoryLabel } from '@/lib/library/categories'

/** The fields of an entry the index needs. */
export interface IndexEntry {
  slug: string
  title: string
  summary: string | null
  category: string
  item_type: string
  tags: string[]
}

/**
 * Systems shown in the "By system" view. An entry appears under a system
 * when it carries the system's tag (or one of its other names) in Tags.
 */
export const SYSTEMS = [
  { slug: 'brakes', label: 'Brakes', tags: ['brakes', 'air brakes', 'abs'] },
  { slug: 'high-voltage-battery', label: 'High-voltage battery', tags: ['high voltage', 'high-voltage battery', 'hv battery', 'ev'] },
  { slug: 'aerial-ladder', label: 'Aerial ladder', tags: ['aerial ladder', 'aerial', 'ladder'] },
  { slug: 'hydraulics', label: 'Hydraulics', tags: ['hydraulics', 'hydraulic'] },
  { slug: 'adas', label: 'Driver-assist sensors (ADAS)', tags: ['adas', 'calibration'] },
  { slug: 'electrical', label: 'Electrical and lighting', tags: ['electrical', 'lighting', 'wiring'] },
  { slug: 'body-and-frame', label: 'Body and frame', tags: ['body', 'frame', 'chassis'] },
  { slug: 'powertrain', label: 'Engine and powertrain', tags: ['engine', 'powertrain', 'transmission'] },
  { slug: 'accessibility', label: 'Wheelchair lifts and ramps', tags: ['wheelchair lift', 'lift', 'ramp'] },
] as const

/** Tags that only organize the library and are not useful as index terms. */
export const HIDDEN_TAGS = new Set(['briefing', 'client-sample'])

export interface IndexGroup { key: string; label: string; entries: IndexEntry[] }
export interface TermRow { term: string; entries: IndexEntry[] }
export interface LetterGroup { letter: string; titles: IndexEntry[]; terms: TermRow[] }

export interface LibraryIndex {
  byCategory: IndexGroup[]
  bySystem: IndexGroup[]
  aToZ: LetterGroup[]
  total: number
}

const byTitle = (a: IndexEntry, b: IndexEntry) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base' })

function normalize(tag: string): string {
  return tag.trim().toLowerCase()
}

function letterOf(text: string): string {
  const c = text.trim().charAt(0).toUpperCase()
  return /[A-Z]/.test(c) ? c : '#'
}

/** Strips "Pre-inspection briefing:" style prefixes so titles file under their subject. */
export function sortTitle(title: string): string {
  return title.replace(/^pre-inspection briefing:\s*/i, '').trim()
}

export function buildIndex(entries: IndexEntry[]): LibraryIndex {
  const sorted = [...entries].sort(byTitle)

  const knownCategories = LIBRARY_CATEGORIES.map(c => c.slug as string)
  const otherCategories = Array.from(new Set(sorted.map(e => e.category))).filter(c => !knownCategories.includes(c)).sort()
  const byCategory = [...knownCategories, ...otherCategories]
    .map(key => ({ key, label: categoryLabel(key), entries: sorted.filter(e => e.category === key) }))
    .filter(g => g.entries.length > 0)

  const bySystem = SYSTEMS
    .map(s => ({
      key: s.slug,
      label: s.label,
      entries: sorted.filter(e => e.tags.some(t => (s.tags as readonly string[]).includes(normalize(t)))),
    }))
    .filter(g => g.entries.length > 0)

  const terms = new Map<string, IndexEntry[]>()
  for (const e of sorted) {
    for (const raw of e.tags) {
      const t = normalize(raw)
      if (!t || HIDDEN_TAGS.has(t)) continue
      const list = terms.get(t) ?? []
      if (!list.includes(e)) list.push(e)
      terms.set(t, list)
    }
  }

  const letters = new Map<string, LetterGroup>()
  const group = (l: string) => {
    if (!letters.has(l)) letters.set(l, { letter: l, titles: [], terms: [] })
    return letters.get(l)!
  }
  for (const e of sorted) group(letterOf(sortTitle(e.title))).titles.push(e)
  for (const [term, list] of Array.from(terms.entries())) group(letterOf(term)).terms.push({ term, entries: list })
  const aToZ = Array.from(letters.values())
    .map(g => ({
      ...g,
      titles: g.titles.sort((a, b) => sortTitle(a.title).localeCompare(sortTitle(b.title), 'en', { sensitivity: 'base' })),
      terms: g.terms.sort((a, b) => a.term.localeCompare(b.term)),
    }))
    .sort((a, b) => (a.letter === '#' ? 1 : b.letter === '#' ? -1 : a.letter.localeCompare(b.letter)))

  return { byCategory, bySystem, aToZ, total: entries.length }
}
