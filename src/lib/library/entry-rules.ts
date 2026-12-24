/**
 * Entry rules for the reference library. An entry can only be published
 * when it keeps facts and field tips apart, lists its sources with the date
 * each was checked, and says when it was last reviewed.
 *
 * The rules read the entry's markdown, so they need no database change:
 *
 *   Last reviewed: 2026-12-23
 *   ## Facts
 *   ## Field tips
 *   ## Sources (link and date checked)
 *   - Maker's service page, https://example.com/page, checked 2026-12-23
 */

export interface EntryCheck {
  key: 'last_reviewed' | 'facts' | 'field_tips' | 'sources'
  label: string
  ok: boolean
}

export interface EntryRulesResult {
  ok: boolean
  checks: EntryCheck[]
  problems: string[]
}

const MONTHS = 'jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|june?|july?|aug(ust)?|sep(t(ember)?)?|oct(ober)?|nov(ember)?|dec(ember)?'
const DATE = new RegExp(
  `(\\b\\d{4}-\\d{1,2}-\\d{1,2}\\b)|(\\b\\d{1,2}/\\d{1,2}/\\d{2,4}\\b)|(\\b(${MONTHS})\\.?\\s+\\d{1,2},?\\s+\\d{4}\\b)`,
  'i',
)
const URL = /https?:\/\/[^\s)>\]]+/i

/** Returns true when the text holds a date in a common written form. */
export function hasDate(text: string): boolean {
  return DATE.test(text)
}

/** Splits markdown into level-2 sections: heading text (lowercase) to its lines. */
export function sections(body: string): Map<string, string[]> {
  const out = new Map<string, string[]>()
  let current: string | null = null
  for (const line of body.split(/\r?\n/)) {
    const h2 = /^##\s+(.+?)\s*#*\s*$/.exec(line)
    if (h2 && !line.startsWith('###')) {
      current = h2[1].toLowerCase()
      if (!out.has(current)) out.set(current, [])
      continue
    }
    if (current) out.get(current)!.push(line)
  }
  return out
}

function findSection(all: Map<string, string[]>, prefix: string): string[] | null {
  for (const [heading, lines] of Array.from(all.entries())) {
    if (heading.startsWith(prefix)) return lines
  }
  return null
}

/** A source line names a link and the date it was checked. */
export function sourceLines(body: string): string[] {
  const lines = findSection(sections(body), 'sources') ?? []
  return lines.filter(l => URL.test(l) && hasDate(l.replace(URL, ' ')))
}

export function checkEntryRules(body: string): EntryRulesResult {
  const all = sections(body ?? '')
  const lastReviewed = (body ?? '').split(/\r?\n/).some(l => /^\s*(\*\*)?last reviewed:?(\*\*)?:?\s*/i.test(l) && hasDate(l))
  const checks: EntryCheck[] = [
    { key: 'last_reviewed', label: 'A "Last reviewed:" line with a date', ok: lastReviewed },
    { key: 'facts', label: 'A "Facts" section', ok: findSection(all, 'facts') !== null },
    { key: 'field_tips', label: 'A separate "Field tips" section', ok: findSection(all, 'field tip') !== null },
    { key: 'sources', label: 'A "Sources" section with at least one link and the date it was checked', ok: sourceLines(body ?? '').length > 0 },
  ]
  const problems = checks.filter(c => !c.ok).map(c => c.label)
  return { ok: problems.length === 0, checks, problems }
}

/** The message shown when publishing is blocked. */
export function publishBlockedMessage(result: EntryRulesResult): string {
  return `This entry can't be published yet. Missing: ${result.problems.join('; ')}.`
}

/** Starting text for a new entry, laid out to meet the rules once filled in. */
export const ENTRY_TEMPLATE = `Last reviewed: 

## Facts

## Field tips

## Sources (link and date checked)
- 
`

/**
 * Drafts written for Andy start with a short note to him as a blockquote,
 * for example "> Draft written on 2026-12-24 from public sources for Andy's
 * review...". The note is for the reviewer, so it comes off when the entry
 * is published. A blockquote counts as that note only when it is the first
 * thing in the entry and mentions both a draft and a review.
 */
export function stripReviewerNote(body: string): string {
  const lines = (body ?? '').split(/\r?\n/)
  let i = 0
  while (i < lines.length && lines[i].trim() === '') i++
  if (i >= lines.length || !lines[i].trimStart().startsWith('>')) return body
  let end = i
  while (end < lines.length && lines[end].trimStart().startsWith('>')) end++
  const note = lines.slice(i, end).join(' ')
  if (!/\bdraft\b/i.test(note) || !/review/i.test(note)) return body
  while (end < lines.length && lines[end].trim() === '') end++
  return lines.slice(end).join('\n')
}

const LAST_REVIEWED_LINE = /^\s*(\*\*)?last reviewed\b/i

/**
 * The text an entry is published with once Andy has reviewed it on `isoDate`
 * (YYYY-MM-DD): the reviewer note comes off and the "Last reviewed:" line
 * carries the date. Adds the line at the top if the entry has none.
 */
export function stampReviewed(body: string, isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) throw new Error(`Not a YYYY-MM-DD date: ${isoDate}`)
  const lines = stripReviewerNote(body ?? '').split('\n')
  const at = lines.findIndex(l => LAST_REVIEWED_LINE.test(l))
  if (at === -1) return `Last reviewed: ${isoDate}\n\n${lines.join('\n')}`
  lines[at] = `Last reviewed: ${isoDate}`
  return lines.join('\n')
}

/** True when the only rule an entry misses is the review date, which the review step adds. */
export function onlyNeedsReviewDate(result: EntryRulesResult): boolean {
  return result.checks.every(c => c.ok || c.key === 'last_reviewed')
}

/** Today's date in New York, where MCSA is run, as YYYY-MM-DD. */
export function todayInNewYork(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now)
}
