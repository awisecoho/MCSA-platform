import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'
import PrintButton from '@/components/training/PrintButton'
import { categoryLabel } from '@/lib/library/categories'
import { sourcesFor, unitTypeBySlug } from '@/lib/reference/unit-types'
import { publishedFactsFor } from '@/lib/reference/unit-facts-repo'
import { publishedComponentsFor } from '@/lib/reference/unit-components-repo'
import { buildChecklist, checklistCoverage, type ChecklistItem } from '@/lib/reference/unit-checklist'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'On-site checklist · Fleet Resource Center' }

function Box() {
  return <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 rounded border-gray-400 accent-[#063456]" aria-label="Done" />
}

function SourceLine({ item }: { item: ChecklistItem }) {
  if (!item.source) return null
  return (
    <p className="text-xs text-gray-500">
      <a href={item.source.url} target="_blank" rel="noopener noreferrer" className="text-amber-700 hover:underline">{item.source.label}</a>
      {item.source.date ? ` (${item.source.date})` : ''}
    </p>
  )
}

function Item({ item }: { item: ChecklistItem }) {
  return (
    <li className="flex gap-3 text-sm break-inside-avoid">
      <Box />
      <div>
        {item.appliesTo && <span className="text-xs text-gray-500">{item.appliesTo}</span>}
        <p className="text-gray-800">{item.text}</p>
        <SourceLine item={item} />
      </div>
    </li>
  )
}

/** A printable on-site checklist for one unit type, built from the published facts and maker documents. Ticks are not saved. */
export default async function ChecklistPage({ searchParams }: { searchParams: { type?: string | string[] } }) {
  const type = typeof searchParams.type === 'string' ? unitTypeBySlug(searchParams.type) : undefined
  if (!type) notFound()

  const [facts, components] = await Promise.all([publishedFactsFor(type.slug), publishedComponentsFor(type.slug)])
  const list = buildChecklist(type.slug, facts, components)
  const { covered, total } = checklistCoverage(list)
  const lookups = sourcesFor(type)

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col print:bg-white">
      <div className="print:hidden"><Navigation /></div>
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6 print:py-0">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Link href={`/find?type=${type.slug}`} className="inline-flex items-center gap-1 text-sm text-[#063456] hover:underline print:hidden">
              <ArrowLeft className="w-4 h-4" /> Back to {type.label.toLowerCase()}
            </Link>
            <p className="text-sm text-gray-500 mt-2">{categoryLabel(type.category)}</p>
            <h1 className="text-3xl font-bold text-[#063456]">On-site checklist: {type.label}</h1>
          </div>
          <div className="print:hidden"><PrintButton /></div>
        </div>

        <p className="text-sm text-gray-600">
          Built from {list.factCount} published {list.factCount === 1 ? 'fact' : 'facts'} and {list.componentCount} maker {list.componentCount === 1 ? 'document' : 'documents'}, with maker documents for {covered} of {total} parts.
          Each line that says something about the unit names its public source. Confirm it on the unit itself. Nothing you tick here is saved.
        </p>

        {list.sections.map(section => {
          const hasParts = (section.components?.length ?? 0) > 0
          if (section.items.length === 0 && !hasParts) return null
          return (
            <section key={section.key} className="bg-white border border-gray-200 rounded-xl p-5 space-y-3 print:border-0 print:p-0 break-inside-avoid-page">
              <div>
                <h2 className="text-lg font-semibold text-[#063456]">{section.heading}</h2>
                <p className="text-sm text-gray-600">{section.intro}</p>
              </div>
              {section.items.length > 0 && (
                <ul className="space-y-3">{section.items.map(i => <Item key={i.key} item={i} />)}</ul>
              )}
              {section.components && (
                <ol className="space-y-4">
                  {section.components.map(part => (
                    <li key={part.component} className="break-inside-avoid">
                      <div className="flex gap-3 text-sm">
                        <Box />
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">
                            {part.component}{part.makers.length > 0 && <span className="font-normal text-gray-500"> · makers on file: {part.makers.join(', ')}</span>}
                          </p>
                          <p className="text-gray-700">Record the maker, model and serial number from the part&apos;s own plate.</p>
                          {part.documents.length === 0 ? (
                            <p className="text-xs text-gray-400">No maker documents published for this part yet.</p>
                          ) : (
                            <ul className="mt-2 space-y-2 border-l-2 border-gray-100 pl-3">
                              {part.documents.map(d => (
                                <li key={d.key}>
                                  {d.appliesTo && <span className="text-xs text-gray-500">{d.appliesTo}</span>}
                                  <p className="text-gray-700">{d.text}</p>
                                  <SourceLine item={d} />
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          )
        })}

        {lookups.length > 0 && (
          <section className="bg-white border border-gray-200 rounded-xl p-5 space-y-3 print:border-0 print:p-0 break-inside-avoid-page">
            <h2 className="text-lg font-semibold text-[#063456]">Public lookups</h2>
            <ul className="space-y-3">
              {lookups.map(s => (
                <li key={s.url} className="flex gap-3 text-sm">
                  <Box />
                  <div>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-amber-700 hover:underline">{s.label}</a>
                    <p className="text-gray-600">{s.note}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="text-xs text-gray-500">
          Makers are listed by name, not ranked. A part with no maker documents still needs its plate recorded. This checklist is for reference only.
        </p>
      </main>
      <div className="print:hidden"><Footer /></div>
    </div>
  )
}
