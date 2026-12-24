'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

/**
 * Publish or unpublish one builder or model fact, or one component row when
 * endpoint is /api/unit-components. Publishing stamps today's review date.
 */
export default function UnitFactActions({ id, status, endpoint = '/api/unit-facts' }: {
  id: string
  status: 'draft' | 'published'
  endpoint?: '/api/unit-facts' | '/api/unit-components'
}) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const action = status === 'draft' ? 'publish' : 'unpublish'

  async function run() {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(`${endpoint}/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error ?? 'Something went wrong')
        return
      }
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className={
          action === 'publish'
            ? 'px-3 py-1.5 text-sm rounded-lg bg-[#063456] text-white hover:bg-[#052a46] disabled:opacity-50'
            : 'px-3 py-1.5 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50'
        }
      >
        {busy ? 'Saving…' : action === 'publish' ? 'Checked, publish' : 'Unpublish'}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
