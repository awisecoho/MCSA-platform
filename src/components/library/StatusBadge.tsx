import { STATUS_LABELS } from '@/lib/library/categories'

const STYLE: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  in_review: 'bg-amber-100 text-amber-800',
  published: 'bg-emerald-100 text-emerald-700',
  archived: 'bg-slate-200 text-slate-600',
}

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${STYLE[status] ?? STYLE.draft}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  )
}
