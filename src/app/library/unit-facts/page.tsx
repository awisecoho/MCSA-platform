import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getUserAccess } from '@/lib/auth'
import { allFacts, type UnitFactRow } from '@/lib/reference/unit-facts-repo'
import { FACT_KIND_LABELS, modelLine } from '@/lib/reference/unit-facts'
import { unitTypeBySlug } from '@/lib/reference/unit-types'
import UnitFactActions from '@/components/reference/UnitFactActions'
import ApproveAllDrafts from '@/components/reference/ApproveAllDrafts'

export const metadata = { title: 'Unit facts · Fleet Resource Center Library' }

function FactRow({ f }: { f: UnitFactRow }) {
  const types = f.unit_types.map(t => unitTypeBySlug(t)?.label ?? t)
  const model = modelLine(f)
  return (
    <li className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-start gap-3">
      <div className="flex-1 space-y-1">
        <p className="text-xs text-gray-500">
          {FACT_KIND_LABELS[f.kind]} · {f.builder ?? 'Every builder'}{model ? ` · ${model}` : ''}
        </p>
        <p className="text-sm text-gray-900">{f.fact}</p>
        <p className="text-xs text-gray-500">
          Source:{' '}
          <a href={f.source_url} target="_blank" rel="noopener noreferrer" className="text-amber-700 hover:underline">{f.source_label}</a>
          {f.source_date ? ` (${f.source_date})` : ''} · checked {f.checked_on}
          {f.reviewed_on ? ` · reviewed ${f.reviewed_on}` : ''}
        </p>
        <p className="text-xs text-gray-400">Shows on: {types.join(', ')}</p>
      </div>
      <UnitFactActions id={f.id} status={f.status} />
    </li>
  )
}

/** Admin page: check each builder or model fact against its source, then publish it to /find. */
export default async function UnitFactsPage() {
  const access = await getUserAccess()
  if (!access.library.canPublish) redirect('/library')
  const facts = await allFacts()
  const drafts = facts.filter(f => f.status === 'draft')
  const published = facts.filter(f => f.status === 'published')

  return (
    <div className="space-y-6">
      <div>
        <Link href="/library" className="text-sm text-gray-500 hover:text-[#063456]">← Library</Link>
        <h1 className="text-2xl font-bold text-[#063456] mt-1">Unit facts</h1>
        <p className="text-sm text-gray-500">
          Where tags and plates are, build specs, required checks and recalls, by unit type and builder. Open each source,
          check the fact, then publish it. Published facts show on the unit type pages at /find.
        </p>
      </div>
      {facts.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
          No facts loaded yet. They load from content/unit-facts/facts.json once the table is set up.
        </div>
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#063456]">Waiting on your check ({drafts.length})</h2>
            <ApproveAllDrafts
              drafts={drafts.map(d => ({ id: d.id, unit_types: d.unit_types }))}
              unitTypeLabels={Object.fromEntries(
                Array.from(new Set(drafts.flatMap(d => d.unit_types))).map(t => [t, unitTypeBySlug(t)?.label ?? t]),
              )}
              endpoint="/api/unit-facts/publish-many"
              noun="facts"
            />
            {drafts.length === 0 ? <p className="text-sm text-gray-500">Nothing waiting.</p> : (
              <ul className="space-y-3">{drafts.map(f => <FactRow key={f.id} f={f} />)}</ul>
            )}
          </section>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#063456]">Published ({published.length})</h2>
            {published.length === 0 ? <p className="text-sm text-gray-500">None yet.</p> : (
              <ul className="space-y-3">{published.map(f => <FactRow key={f.id} f={f} />)}</ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}
