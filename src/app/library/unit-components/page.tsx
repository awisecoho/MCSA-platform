import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getUserAccess } from '@/lib/auth'
import { allComponents, type UnitComponentRow } from '@/lib/reference/unit-components-repo'
import { RESOURCE_KIND_LABELS } from '@/lib/reference/unit-components'
import { unitTypeBySlug } from '@/lib/reference/unit-types'
import UnitFactActions from '@/components/reference/UnitFactActions'
import ApproveAllDrafts from '@/components/reference/ApproveAllDrafts'

export const metadata = { title: 'Components · Fleet Resource Center Library' }

function ComponentRow({ c }: { c: UnitComponentRow }) {
  const types = c.unit_types.map(t => unitTypeBySlug(t)?.label ?? t)
  return (
    <li className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-start gap-3">
      <div className="flex-1 space-y-1">
        <p className="text-xs text-gray-500">
          {c.component} · {c.maker ?? 'Every maker'}{c.models ? ` · ${c.models}` : ''}
        </p>
        <p className="text-sm text-gray-900">
          <a href={c.source_url} target="_blank" rel="noopener noreferrer" className="text-amber-700 font-medium hover:underline">{c.title}</a>
          <span className="text-gray-500"> · {RESOURCE_KIND_LABELS[c.resource_kind]}{c.source_date ? ` · ${c.source_date}` : ''}</span>
        </p>
        {c.note && <p className="text-sm text-gray-700">{c.note}</p>}
        <p className="text-xs text-gray-500">
          {c.source_status === 'read' ? 'Opened and read' : 'Found by search, not opened yet'} on {c.checked_on}
          {c.reviewed_on ? ` · reviewed ${c.reviewed_on}` : ''}
        </p>
        <p className="text-xs text-gray-400">Shows on: {types.join(', ')}</p>
      </div>
      <UnitFactActions id={c.id} status={c.status} endpoint="/api/unit-components" />
    </li>
  )
}

/** Admin page: open each maker document, check it, then publish it to /find. */
export default async function UnitComponentsPage() {
  const access = await getUserAccess()
  if (!access.library.canPublish) redirect('/library')
  const rows = await allComponents()
  const drafts = rows.filter(c => c.status === 'draft')
  const published = rows.filter(c => c.status === 'published')

  return (
    <div className="space-y-6">
      <div>
        <Link href="/library" className="text-sm text-gray-500 hover:text-[#063456]">← Library</Link>
        <h1 className="text-2xl font-bold text-[#063456] mt-1">Components</h1>
        <p className="text-sm text-gray-500">
          The parts of each unit type, the makers of each part, and a public manual, parts list or spec guide from each maker.
          Open each link, check it is the maker&apos;s document, then publish it. Published rows show on the unit type pages at /find.
        </p>
      </div>
      {rows.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
          No component rows loaded yet. They load from content/unit-components/components.json once the table is set up.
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
              endpoint="/api/unit-components/publish-many"
              noun="rows"
            />
            {drafts.length === 0 ? <p className="text-sm text-gray-500">Nothing waiting.</p> : (
              <ul className="space-y-3">{drafts.map(c => <ComponentRow key={c.id} c={c} />)}</ul>
            )}
          </section>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#063456]">Published ({published.length})</h2>
            {published.length === 0 ? <p className="text-sm text-gray-500">None yet.</p> : (
              <ul className="space-y-3">{published.map(c => <ComponentRow key={c.id} c={c} />)}</ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}
