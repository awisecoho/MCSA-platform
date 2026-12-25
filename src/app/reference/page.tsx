import Link from 'next/link'
import { Search } from 'lucide-react'
import { z } from 'zod'
import { listPublished, PAGE_SIZE } from '@/lib/library/repo'
import { LIBRARY_CATEGORIES, CATEGORY_SLUGS, categoryLabel } from '@/lib/library/categories'
import ReferenceNotice from '@/components/reference/ReferenceNotice'

export const metadata = { title: 'Reference library · Fleet Resource Center' }

const querySchema = z.object({
  q: z.string().trim().max(200).optional(),
  category: z.enum(CATEGORY_SLUGS).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
})

export default async function ReferencePage({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const parsed = querySchema.safeParse(searchParams)
  const filters: z.infer<typeof querySchema> = parsed.success ? parsed.data : { page: 1 }
  const { items, total } = await listPublished(filters)
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const href = (patch: Record<string, string | undefined>) => {
    const sp = new URLSearchParams()
    const next = { q: filters.q, category: filters.category, ...patch }
    for (const [k, v] of Object.entries(next)) if (v) sp.set(k, v)
    const qs = sp.toString()
    return qs ? `/reference?${qs}` : '/reference'
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#063456]">Reference library</h1>
        <p className="text-sm text-gray-500">Pre-inspection briefings and references for appraisers, by vehicle type.</p>
      </div>
      <ReferenceNotice />
      <div className="flex flex-wrap gap-2 text-sm">
        <Link href="/reference/browse" className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 hover:border-gray-400">Library index</Link>
        <Link href="/reference/quick-start" className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 hover:border-gray-400">Pre-inspection quick start</Link>
      </div>

      <form action="/reference" className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input type="search" name="q" defaultValue={filters.q ?? ''} placeholder="Search the reference library"
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-amber-400" />
        {filters.category && <input type="hidden" name="category" value={filters.category} />}
      </form>

      <div className="flex flex-wrap gap-2">
        <Link href={href({ category: undefined, page: undefined })}
          className={`px-3 py-1.5 text-xs font-medium rounded-full border ${!filters.category ? 'bg-[#063456] text-white border-[#063456]' : 'border-gray-200 text-gray-600 bg-white hover:border-gray-400'}`}>
          All
        </Link>
        {LIBRARY_CATEGORIES.map(c => (
          <Link key={c.slug} href={href({ category: c.slug, page: undefined })}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border ${filters.category === c.slug ? 'bg-[#063456] text-white border-[#063456]' : 'border-gray-200 text-gray-600 bg-white hover:border-gray-400'}`}>
            {c.label}
          </Link>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16 text-gray-500 text-sm">
          {filters.q || filters.category ? 'No published entries match.' : 'No entries are published yet.'}
        </div>
      ) : (
        <ul className="divide-y divide-gray-100 bg-white border border-gray-200 rounded-xl">
          {items.map(i => (
            <li key={i.id}>
              <Link href={`/reference/${i.slug}`} className="block px-4 py-3 hover:bg-gray-50">
                <div className="font-medium text-[#063456]">{i.title}</div>
                {i.summary && <div className="text-sm text-gray-600">{i.summary}</div>}
                <div className="text-xs text-gray-400 mt-0.5">{categoryLabel(i.category)}</div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          {filters.page > 1 && <Link href={href({ page: String(filters.page - 1) })} className="text-amber-700 hover:underline">Previous</Link>}
          <span className="text-gray-500">Page {filters.page} of {pages}</span>
          {filters.page < pages && <Link href={href({ page: String(filters.page + 1) })} className="text-amber-700 hover:underline">Next</Link>}
        </div>
      )}
    </div>
  )
}
