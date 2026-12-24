import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ExternalLink } from 'lucide-react'
import { allPublished } from '@/lib/library/repo'
import { LIBRARY_CATEGORIES } from '@/lib/library/categories'
import { extractSection, extractLinks } from '@/lib/reference/sections'
import MarkdownPreview from '@/components/library/MarkdownPreview'
import ReferenceNotice from '@/components/reference/ReferenceNotice'

function isBriefing(e: { tags: string[]; title: string }): boolean {
  return e.tags.some(t => t.toLowerCase() === 'briefing') || /^pre-inspection briefing/i.test(e.title)
}

export default async function QuickStartPage({ params }: { params: { category: string } }) {
  const category = LIBRARY_CATEGORIES.find(c => c.slug === params.category)
  if (!category) notFound()

  const entries = (await allPublished()).filter(e => e.category === category.slug)
  const briefings = entries.filter(isBriefing)
  const briefing = briefings[0]
  const others = entries.filter(e => e !== briefing)

  const collect = briefing ? extractSection(briefing.body_md, 'what to document') : ''
  const safety = briefing ? extractSection(briefing.body_md, 'safety') : ''
  const links = briefing
    ? extractLinks([
        extractSection(briefing.body_md, 'repair guides'),
        extractSection(briefing.body_md, 'manufacturer resources'),
        extractSection(briefing.body_md, 'sources'),
      ].join('\n'))
    : []

  return (
    <div className="space-y-5">
      <div>
        <Link href="/reference/quick-start" className="text-sm text-gray-500 hover:text-[#063456]">All vehicle types</Link>
        <h1 className="text-2xl font-bold text-[#063456] mt-1">Quick start: {category.label}</h1>
      </div>
      <ReferenceNotice />

      {!briefing ? (
        <p className="text-sm text-gray-500 bg-white border border-gray-200 rounded-xl p-4">
          No briefing is published for this vehicle type yet.
        </p>
      ) : (
        <>
          <section className="bg-white border border-gray-200 rounded-xl p-4">
            <h2 className="font-semibold text-gray-900">Briefing</h2>
            <Link href={`/reference/${briefing.slug}`} className="text-amber-700 hover:underline text-sm">{briefing.title}</Link>
            {briefing.summary && <p className="text-sm text-gray-600 mt-1">{briefing.summary}</p>}
          </section>

          {safety && (
            <section className="bg-white border border-gray-200 rounded-xl p-4">
              <h2 className="font-semibold text-gray-900 mb-2">Safety and special operations</h2>
              <MarkdownPreview body={safety} />
            </section>
          )}

          <section className="bg-white border border-gray-200 rounded-xl p-4">
            <h2 className="font-semibold text-gray-900 mb-2">What to collect</h2>
            {collect ? <MarkdownPreview body={collect} /> : <p className="text-sm text-gray-500">The briefing has no &quot;What to document&quot; list yet.</p>}
          </section>

          <section className="bg-white border border-gray-200 rounded-xl p-4">
            <h2 className="font-semibold text-gray-900 mb-2">Manufacturer links</h2>
            {links.length === 0 ? <p className="text-sm text-gray-500">No links listed in the briefing yet.</p> : (
              <ul className="space-y-1 text-sm">
                {links.map(l => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-amber-700 hover:underline">
                      {l.label} <ExternalLink className="w-3 h-3" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {others.length > 0 && (
        <section className="bg-white border border-gray-200 rounded-xl p-4">
          <h2 className="font-semibold text-gray-900 mb-2">More for this vehicle type</h2>
          <ul className="space-y-1 text-sm">
            {others.map(e => <li key={e.slug}><Link href={`/reference/${e.slug}`} className="text-[#063456] hover:underline">{e.title}</Link></li>)}
          </ul>
        </section>
      )}
    </div>
  )
}
