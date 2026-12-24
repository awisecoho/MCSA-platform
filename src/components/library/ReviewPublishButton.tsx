'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

/**
 * Andy's one-step publish for a draft he has read: asks once, then dates the
 * "Last reviewed:" line today, takes off the note to the reviewer and publishes.
 */
export default function ReviewPublishButton({
  itemId, baseVersion, today, disabledReason,
}: { itemId: string; baseVersion: number; today: string; disabledReason?: string }) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function publish() {
    setBusy(true); setError(null)
    try {
      const res = await fetch(`/api/library/${itemId}/publish-reviewed`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base_version: baseVersion }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not publish')
      setConfirming(false)
      router.refresh()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (disabledReason) return <p className="text-xs text-gray-500 max-w-xs">{disabledReason}</p>

  return (
    <div className="space-y-2">
      {!confirming ? (
        <button onClick={() => setConfirming(true)}
          className="px-3 py-2 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700">
          Reviewed, publish
        </button>
      ) : (
        <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 space-y-2 max-w-xs">
          <p className="text-sm text-gray-700">
            Publish with &ldquo;Last reviewed: {today}&rdquo;? The draft note at the top comes off, and readers will see the entry.
          </p>
          <div className="flex gap-2">
            <button onClick={publish} disabled={busy}
              className="px-3 py-1.5 rounded-lg text-sm bg-emerald-600 text-white disabled:opacity-50">
              {busy ? 'Publishing…' : 'Publish'}
            </button>
            <button onClick={() => setConfirming(false)} disabled={busy}
              className="px-3 py-1.5 rounded-lg text-sm text-gray-600">Cancel</button>
          </div>
        </div>
      )}
      {error && <p className="text-sm text-red-600 max-w-xs">{error}</p>}
    </div>
  )
}
