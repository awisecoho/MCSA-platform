'use client'

import { useState } from 'react'
import Link from 'next/link'
import { checklistFor, VEHICLE_TYPES } from '@/lib/file-review/checklist'

interface Entry { slug: string; title: string; category: string }

export default function FileReviewChecklist({ entries }: { entries: Entry[] }) {
  const [type, setType] = useState(VEHICLE_TYPES[0].slug)
  const [done, setDone] = useState<Record<string, boolean>>({})
  const groups = checklistFor(type)
  const items = groups.flatMap(g => g.items)
  const count = items.filter(i => done[i.id]).length
  const related = entries.filter(e => e.category === type)

  function pick(next: string) {
    setType(next)
    setDone({})
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm text-gray-700">
          <span className="block mb-1 font-medium">Vehicle type</span>
          <select value={type} onChange={e => pick(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-amber-400">
            {VEHICLE_TYPES.map(v => <option key={v.slug} value={v.slug}>{v.label}</option>)}
          </select>
        </label>
        <span className="text-sm text-gray-500 pb-2">{count} of {items.length} checked</span>
        <button onClick={() => setDone({})} className="ml-auto text-sm text-amber-700 hover:underline pb-2">Clear</button>
      </div>

      {groups.map(g => (
        <section key={g.group} className="bg-white border border-gray-200 rounded-xl p-4">
          <h2 className="font-semibold text-gray-900 mb-2">{g.group}</h2>
          <ul className="space-y-2">
            {g.items.map(i => (
              <li key={i.id}>
                <label className="flex items-start gap-2 text-sm text-gray-700">
                  <input type="checkbox" className="mt-1" checked={!!done[i.id]}
                    onChange={e => setDone(d => ({ ...d, [i.id]: e.target.checked }))} />
                  <span className={done[i.id] ? 'line-through text-gray-400' : ''}>{i.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="bg-white border border-gray-200 rounded-xl p-4 space-y-2">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-semibold text-gray-900">Library entries for this vehicle type</h2>
          <Link href={`/reference/quick-start/${type}`} className="text-xs text-amber-700 hover:underline">Quick start</Link>
        </div>
        {related.length === 0 ? (
          <p className="text-sm text-gray-500">No entries are published for this vehicle type yet.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {related.map(e => (
              <li key={e.slug}><Link href={`/reference/${e.slug}`} target="_blank" className="text-[#07061f] hover:underline">{e.title}</Link></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
