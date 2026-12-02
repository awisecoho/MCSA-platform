'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Search } from 'lucide-react'
import { LIBRARY_CATEGORIES, JURISDICTIONS, ITEM_TYPE_LABELS, STATUS_LABELS } from '@/lib/library/categories'

const selectCls = 'border border-gray-200 rounded-lg px-2.5 py-2 text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-400'

export default function LibraryFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const [pending, startTransition] = useTransition()

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString())
    if (value) next.set(key, value); else next.delete(key)
    next.delete('page')
    startTransition(() => router.push(`${pathname}?${next.toString()}`))
  }

  return (
    <div className={`bg-white border border-gray-200 rounded-xl p-3 flex flex-col md:flex-row gap-2 ${pending ? 'opacity-70' : ''}`}>
      <form className="flex-1 relative" onSubmit={e => { e.preventDefault(); update('q', q.trim()) }}>
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={q} onChange={e => setQ(e.target.value)} placeholder="Search titles and summaries"
          className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
        />
      </form>
      <div className="grid grid-cols-2 md:flex gap-2">
        <select aria-label="Type" className={selectCls} value={params.get('type') ?? ''} onChange={e => update('type', e.target.value)}>
          <option value="">All types</option>
          {Object.entries(ITEM_TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select aria-label="Category" className={selectCls} value={params.get('category') ?? ''} onChange={e => update('category', e.target.value)}>
          <option value="">All categories</option>
          {LIBRARY_CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
        </select>
        <select aria-label="Status" className={selectCls} value={params.get('status') ?? ''} onChange={e => update('status', e.target.value)}>
          <option value="">Active items</option>
          {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select aria-label="State" className={selectCls} value={params.get('jurisdiction') ?? ''} onChange={e => update('jurisdiction', e.target.value)}>
          <option value="">Any state</option>
          {JURISDICTIONS.map(j => <option key={j.code} value={j.code}>{j.label}</option>)}
        </select>
      </div>
    </div>
  )
}
