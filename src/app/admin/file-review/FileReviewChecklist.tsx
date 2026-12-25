'use client'

import { useState } from 'react'
import Link from 'next/link'
import { checklistFor, VEHICLE_TYPES } from '@/lib/file-review/checklist'
import type { UnitReview, UnitReviewItem } from '@/lib/file-review/unit-review'

interface Entry { slug: string; title: string; category: string }
interface UnitTypeOption { slug: string; label: string; category: string }

function Sources({ item }: { item: Pick<UnitReviewItem, 'sources'> }) {
  if (item.sources.length === 0) return null
  return (
    <p className="text-xs text-gray-500 space-x-2">
      {item.sources.map((s, n) => (
        <a key={`${s.url}-${n}`} href={s.url} target="_blank" rel="noopener noreferrer" className="text-amber-700 hover:underline">
          {s.label}{s.date ? ` (${s.date})` : ''}
        </a>
      ))}
    </p>
  )
}

export default function FileReviewChecklist({ entries, unitTypes, reviews }: {
  entries: Entry[]
  unitTypes: UnitTypeOption[]
  reviews: Record<string, UnitReview>
}) {
  const [type, setType] = useState(VEHICLE_TYPES[0].slug)
  const [unit, setUnit] = useState('')
  const [done, setDone] = useState<Record<string, boolean>>({})
  const groups = checklistFor(type)
  const review = unit ? reviews[unit] : undefined
  const unitItems = review ? review.groups.flatMap(g => g.items) : []
  const items = [...groups.flatMap(g => g.items), ...unitItems]
  const count = items.filter(i => done[i.id]).length
  const related = entries.filter(e => e.category === type)
  const unitLabel = unitTypes.find(u => u.slug === unit)?.label

  function pickType(next: string) {
    setType(next)
    if (unitTypes.find(u => u.slug === unit)?.category !== next) setUnit('')
    setDone({})
  }

  function pickUnit(next: string) {
    setUnit(next)
    const category = unitTypes.find(u => u.slug === next)?.category
    if (category) setType(category)
    setDone({})
  }

  // A plain function, not a component, so the boxes are not remounted on each tick.
  function box(id: string) {
    return (
      <input type="checkbox" className="mt-1" checked={!!done[id]}
        onChange={e => setDone(d => ({ ...d, [id]: e.target.checked }))} />
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm text-gray-700">
          <span className="block mb-1 font-medium">Unit type</span>
          <select value={unit} onChange={e => pickUnit(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-amber-400">
            <option value="">None, vehicle type only</option>
            {unitTypes.map(u => <option key={u.slug} value={u.slug}>{u.label}</option>)}
          </select>
        </label>
        <label className="text-sm text-gray-700">
          <span className="block mb-1 font-medium">Vehicle type</span>
          <select value={type} onChange={e => pickType(e.target.value)}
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
                  {box(i.id)}
                  <span className={done[i.id] ? 'line-through text-gray-400' : ''}>{i.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {review && (
        <div className="space-y-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold text-[#063456]">{unitLabel} checks</h2>
            <Link href={`/find/checklist?type=${unit}`} target="_blank" className="text-xs text-amber-700 hover:underline">On-site checklist</Link>
          </div>
          <p className="text-sm text-gray-500">
            Built from {review.factCount} published facts and {review.componentCount} maker documents. The line under each check is what it rests on.
          </p>
          {review.groups.map(g => (
            <section key={g.key} className="bg-white border border-gray-200 rounded-xl p-4">
              <h3 className="font-semibold text-gray-900 mb-2">{g.heading}</h3>
              <ul className="space-y-3">
                {g.items.map(i => (
                  <li key={i.id}>
                    <label className="flex items-start gap-2 text-sm text-gray-700">
                      {box(i.id)}
                      <span className="space-y-1">
                        <span className={`block ${done[i.id] ? 'line-through text-gray-400' : ''}`}>{i.label}</span>
                        {i.appliesTo && <span className="block text-xs text-gray-500">{i.appliesTo}</span>}
                        {i.reference && <span className="block text-xs text-gray-600">{i.reference}</span>}
                      </span>
                    </label>
                    <div className="pl-6"><Sources item={i} /></div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {review.teachingNotes.length > 0 && (
            <section className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <h3 className="font-semibold text-gray-900 mb-1">Safety points to go over with the trainee</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                {review.teachingNotes.map(n => (
                  <li key={n.key}>
                    {n.appliesTo && <span className="block text-xs text-gray-500">{n.appliesTo}</span>}
                    <span className="block">{n.text}</span>
                    {n.source && <Sources item={{ sources: [n.source] }} />}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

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
              <li key={e.slug}><Link href={`/reference/${e.slug}`} target="_blank" className="text-[#063456] hover:underline">{e.title}</Link></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
