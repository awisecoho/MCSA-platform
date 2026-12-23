/**
 * Pulls named sections out of an entry's markdown, at any heading level,
 * for the quick start pages.
 */

/** Text under the first heading whose words start with `name`, up to the next heading of the same or higher level. */
export function extractSection(body: string, name: string): string {
  const lines = (body ?? '').split(/\r?\n/)
  const want = name.toLowerCase()
  let level = 0
  const out: string[] = []
  for (const line of lines) {
    const h = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line)
    if (level === 0) {
      if (h && h[2].toLowerCase().startsWith(want)) level = h[1].length
      continue
    }
    if (h && h[1].length <= level) break
    out.push(line)
  }
  return out.join('\n').trim()
}

export interface SourceLink { label: string; url: string }

/** Links written as [label](url) or bare https URLs, in order, without repeats. */
export function extractLinks(markdown: string): SourceLink[] {
  const found: SourceLink[] = []
  const seen = new Set<string>()
  const add = (label: string, url: string) => {
    const clean = url.replace(/[.,;:]+$/, '')
    if (!/^https?:\/\//i.test(clean) || seen.has(clean)) return
    seen.add(clean)
    found.push({ label: label.trim() || clean, url: clean })
  }
  const md = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/gi
  let m: RegExpExecArray | null
  let rest = markdown ?? ''
  while ((m = md.exec(markdown ?? '')) !== null) {
    add(m[1], m[2])
    rest = rest.replace(m[0], ' ')
  }
  const bare = /https?:\/\/[^\s)>\]]+/gi
  for (const line of rest.split(/\r?\n/)) {
    let b: RegExpExecArray | null
    while ((b = bare.exec(line)) !== null) {
      const before = line.slice(0, b.index).replace(/^[\s*-]+/, '').replace(/[,:\s-]+$/, '')
      add(before, b[0])
    }
  }
  return found
}
