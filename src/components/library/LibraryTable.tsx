import Link from 'next/link'
import { Paperclip } from 'lucide-react'
import StatusBadge from './StatusBadge'
import { categoryLabel, ITEM_TYPE_LABELS } from '@/lib/library/categories'
import type { LibraryItemSummary } from '@/types/library'

function ago(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  return new Date(iso).toLocaleDateString()
}

export default function LibraryTable({ items, owners }: { items: LibraryItemSummary[]; owners: Record<string, string> }) {
  if (items.length === 0) {
    return <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">No items match.</div>
  }
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Phone: cards */}
      <ul className="md:hidden divide-y divide-gray-100">
        {items.map(i => (
          <li key={i.id}>
            <Link href={`/library/${i.slug}`} className="block p-4 hover:bg-gray-50">
              <div className="flex items-start justify-between gap-3">
                <span className="font-medium text-gray-900">{i.title}</span>
                <StatusBadge status={i.status} />
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {ITEM_TYPE_LABELS[i.item_type]} · {categoryLabel(i.category)}{i.jurisdiction !== 'ALL' ? ` · ${i.jurisdiction}` : ''} · {ago(i.updated_at)}
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {/* Desktop: table */}
      <table className="hidden md:table w-full text-sm">
        <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-4 py-3">Title</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">State</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Owner</th>
            <th className="px-4 py-3">Updated</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {items.map(i => (
            <tr key={i.id} className="hover:bg-gray-50">
              <td className="px-4 py-3">
                <Link href={`/library/${i.slug}`} className="font-medium text-[#07061f] hover:text-amber-700">{i.title}</Link>
                {i.file_count > 0 && <Paperclip className="inline w-3.5 h-3.5 ml-1.5 text-gray-400" aria-label={`${i.file_count} files`} />}
              </td>
              <td className="px-4 py-3 text-gray-600">{ITEM_TYPE_LABELS[i.item_type]}</td>
              <td className="px-4 py-3 text-gray-600">{categoryLabel(i.category)}</td>
              <td className="px-4 py-3 text-gray-600">{i.jurisdiction}</td>
              <td className="px-4 py-3"><StatusBadge status={i.status} /></td>
              <td className="px-4 py-3 text-gray-600">{owners[i.owner_clerk_id] ?? '—'}</td>
              <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{ago(i.updated_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
