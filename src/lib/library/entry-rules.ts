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
