'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

export interface DraftRef {
  id: string
  unit_types: string[]
}

/**
 * Publish every draft on the page at once, or every draft for one unit type.
 * Asks for a second click before it publishes, and only publishes the drafts
 * that were on the page when it loaded.
 */
export default function ApproveAllDrafts({ drafts, unitTypeLabels, endpoint, noun }: {
  drafts: DraftRef[]
  /** Unit type slug to label, for the unit types these drafts show on. */
  unitTypeLabels: Record<string, string>
  endpoint: '/api/unit-facts/publish-many' | '/api/unit-components/publish-many'
  /** Plural word for the rows, such as "facts" or "rows". */
  noun: string
}) {
  const router = useRouter()
  const [unitType, setUnitType] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const counts = useMemo(() => {
    const m = new Map<string, number>()
    for (const d of drafts) for (const t of d.unit_types) m.set(t, (m.get(t) ?? 0) + 1)
    return Array.from(m.entries())
      .map(([slug, count]) => ({ slug, count, label: unitTypeLabels[slug] ?? slug }))
      .sort((a, b) => a.label.localeCompare(b.label))
  }, [drafts, unitTypeLabels])

  const chosen = useMemo(
    () => (unitType ? drafts.filter(d => d.unit_types.includes(unitType)) : drafts),
    [drafts, unitType],
  )
  const scopeLabel = unitType ? `${unitTypeLabels[unitType] ?? unitType} ` : ''
  const n = chosen.length.toLocaleString('en-US')

  async function publish() {
    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: chosen.map(d => d.id), unitType: unitType || null }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong')
        return
      }
      const published = Number(data.published ?? 0).toLocaleString('en-US')
      const skipped = Number(data.requested ?? 0) - Number(data.published ?? 0)
      setMessage(
        `Published ${published} ${noun}.` + (skipped > 0 ? ` ${skipped.toLocaleString('en-US')} were already published or changed, so they were left alone.` : ''),
      )
      setConfirming(false)
      setUnitType('')
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  if (drafts.length === 0) return message ? <p className="text-sm text-green-700">{message}</p> : null

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3">
      <div className="flex flex-col md:flex-row md:items-end gap-3">
        <label className="flex-1 text-sm text-gray-700">
          <span className="block mb-1 font-medium">Approve drafts for</span>
          <select
            value={unitType}
            onChange={e => { setUnitType(e.target.value); setConfirming(false); setMessage(null) }}
            disabled={busy}
            className="w-full md:w-80 border border-gray-300 rounded-lg px-3 py-2 bg-white"
          >
            <option value="">Every unit type ({drafts.length.toLocaleString('en-US')})</option>
            {counts.map(c => (
              <option key={c.slug} value={c.slug}>{c.label} ({c.count.toLocaleString('en-US')})</option>
            ))}
          </select>
        </label>
        {!confirming && (
          <button
            type="button"
            onClick={() => { setConfirming(true); setMessage(null); setError(null) }}
            disabled={busy || chosen.length === 0}
            className="px-4 py-2 text-sm rounded-lg bg-[#063456] text-white hover:bg-[#052a46] disabled:opacity-50"
          >
            Approve all {n} {scopeLabel}{noun}
          </button>
        )}
      </div>
      {confirming && (
        <div className="bg-white border border-amber-300 rounded-lg p-3 space-y-2">
          <p className="text-sm text-gray-800">
            Publish {n} {scopeLabel}{noun}? They will show on the unit type pages at /find right away, each stamped
            as reviewed today. You can unpublish any of them later.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={publish}
              disabled={busy}
              className="px-4 py-2 text-sm rounded-lg bg-[#063456] text-white hover:bg-[#052a46] disabled:opacity-50"
            >
              {busy ? 'Publishing…' : `Yes, publish ${n}`}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={busy}
              className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      {message && <p className="text-sm text-green-700">{message}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}
