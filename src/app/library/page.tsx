import Link from 'next/link'
import { Plus, Inbox, Users, ClipboardCheck, Link2, Tag, Wrench } from 'lucide-react'
import LibraryFilters from '@/components/library/LibraryFilters'
import LibraryTable from '@/components/library/LibraryTable'
import { listQuerySchema } from '@/lib/library/schemas'
import { listItems, reviewQueue, PAGE_SIZE } from '@/lib/library/repo'
import { displayNames } from '@/lib/library/people'
import { getUserAccess } from '@/lib/auth'

export const metadata = { title: 'Library · Fleet Resource Center' }

export default async function LibraryPage({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const parsed = listQuerySchema.safeParse(searchParams)
  const filters = parsed.success ? parsed.data : { page: 1 }
  const [{ items, total }, queue, access] = await Promise.all([listItems(filters), reviewQueue(), getUserAccess()])
  const owners = await displayNames(items.map(i => i.owner_clerk_id))
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const page = filters.page

  const pageHref = (p: number) => {
    const sp = new URLSearchParams(Object.entries(searchParams).filter(([, v]) => v) as [string, string][])
    sp.set('page', String(p))
    return `/library?${sp.toString()}`
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#063456]">Library</h1>
          <p className="text-sm text-gray-500">{total} item{total === 1 ? '' : 's'}</p>
        </div>
        <div className="flex gap-2">
          {access.role === 'admin' && (
            <Link href="/admin/library-team" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50">
              <Users className="w-4 h-4" /> Team
            </Link>
          )}
          {access.role === 'admin' && (
            <Link href="/admin/file-review" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50">
              <ClipboardCheck className="w-4 h-4" /> File review
            </Link>
          )}
          {access.role === 'admin' && (
            <Link href="/admin/client-links" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50">
              <Link2 className="w-4 h-4" /> Client links
            </Link>
          )}
          {access.library.canPublish && (
            <Link href="/library/unit-facts" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50">
              <Tag className="w-4 h-4" /> Unit facts
            </Link>
          )}
          {access.library.canPublish && (
            <Link href="/library/unit-components" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50">
              <Wrench className="w-4 h-4" /> Components
            </Link>
          )}
          <Link href="/library/review" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50">
            <Inbox className="w-4 h-4" /> Review queue
            {queue.length > 0 && <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-1.5 rounded-full">{queue.length}</span>}
          </Link>
          <Link href="/library/new" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#063456] text-white text-sm font-medium hover:bg-[#0a4773]">
            <Plus className="w-4 h-4" /> New item
          </Link>
        </div>
      </div>
      <LibraryFilters />
      <LibraryTable items={items} owners={owners} />
      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          {page > 1 && <Link href={pageHref(page - 1)} className="text-amber-700 hover:underline">← Previous</Link>}
          <span className="text-gray-500">Page {page} of {pages}</span>
          {page < pages && <Link href={pageHref(page + 1)} className="text-amber-700 hover:underline">Next →</Link>}
        </div>
      )}
    </div>
  )
}
