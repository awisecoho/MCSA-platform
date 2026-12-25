import Link from 'next/link'
import { allPublished } from '@/lib/library/repo'
import { buildIndex, sortTitle, type IndexEntry } from '@/lib/reference/index-builder'
import ReferenceNotice from '@/components/reference/ReferenceNotice'

export const metadata = { title: 'Library index · Fleet Resource Center' }

const VIEWS = [
  { key: 'category', label: 'By vehicle type' },
  { key: 'system', label: 'By system' },
  { key: 'az', label: 'A to Z' },
] as const

function EntryLink({ e, plain }: { e: IndexEntry; plain?: boolean }) {
  return (
    <Link href={`/reference/${e.slug}`} className="text-[#063456] hover:text-amber-700 hover:underline">
      {plain ? sortTitle(e.title) : e.title}
    </Link>
  )
}

export default async function BrowsePage({ searchParams }: { searchParams: { view?: string } }) {
  const view = VIEWS.some(v => v.key === searchParams.view) ? searchParams.view! : 'category'
  const index = buildIndex(await allPublished())

  return (
    <div className="space-y-5">
      <div>
        <Link href="/reference" className="text-sm text-gray-500 hover:text-[#063456]">Back to the reference library</Link>
        <h1 className="text-2xl font-bold text-[#063456] mt-1">Library index</h1>
        <p className="text-sm text-gray-500">{index.total} published entr{index.total === 1 ? 'y' : 'ies'}. The index updates as entries are published.</p>
      </div>
      <ReferenceNotice />

      <div className="flex gap-2">
        {VIEWS.map(v => (
          <Link key={v.key} href={`/reference/browse?view=${v.key}`}
            className={`px-3 py-1.5 text-sm rounded-lg border ${view === v.key ? 'bg-[#063456] text-white border-[#063456]' : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'}`}>
            {v.label}
          </Link>
        ))}
      </div>

      {index.total === 0 && <p className="text-sm text-gray-500 py-10 text-center">No entries are published yet.</p>}

      {view === 'category' && index.byCategory.map(g => (
        <section key={g.key} className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-semibold text-gray-900">{g.label}</h2>
            <Link href={`/reference/quick-start/${g.key}`} className="text-xs text-amber-700 hover:underline">Quick start</Link>
          </div>
          <ul className="mt-2 space-y-1 text-sm">{g.entries.map(e => <li key={e.slug}><EntryLink e={e} /></li>)}</ul>
        </section>
      ))}

      {view === 'system' && (index.bySystem.length === 0 && index.total > 0
        ? <p className="text-sm text-gray-500">No published entries are tagged with a system yet. Add a system name such as brakes or hydraulics to an entry&apos;s tags to list it here.</p>
        : index.bySystem.map(g => (
          <section key={g.key} className="bg-white border border-gray-200 rounded-xl p-4">
            <h2 className="font-semibold text-gray-900">{g.label}</h2>
            <ul className="mt-2 space-y-1 text-sm">{g.entries.map(e => <li key={e.slug}><EntryLink e={e} /></li>)}</ul>
          </section>
        )))}

      {view === 'az' && (
        <>
          <nav className="flex flex-wrap gap-1 text-sm">
            {index.aToZ.map(g => <a key={g.letter} href={`#letter-${g.letter}`} className="px-2 py-0.5 rounded bg-white border border-gray-200 hover:border-gray-400">{g.letter}</a>)}
          </nav>
          {index.aToZ.map(g => (
            <section key={g.letter} id={`letter-${g.letter}`} className="bg-white border border-gray-200 rounded-xl p-4">
              <h2 className="font-semibold text-gray-900">{g.letter}</h2>
              <ul className="mt-2 space-y-1 text-sm">
                {g.titles.map(e => <li key={`t-${e.slug}`}><EntryLink e={e} plain /></li>)}
                {g.terms.map(t => (
                  <li key={`k-${t.term}`} className="text-gray-700">
                    <span className="capitalize">{t.term}</span>
                    <span className="text-gray-400">: see </span>
                    {t.entries.map((e, i) => <span key={e.slug}>{i > 0 && ', '}<EntryLink e={e} plain /></span>)}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  )
}
