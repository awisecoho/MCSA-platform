'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface V { id: string; version_number: number; change_note: string | null; created_by: string; created_at: string }

export default function VersionHistory({ itemId, current, canRestore, names }: {
  itemId: string; current: number | null; canRestore: boolean; names: Record<string, string>
}) {
  const router = useRouter()
  const [versions, setVersions] = useState<V[] | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/library/${itemId}/versions`).then(r => r.json()).then(d => setVersions(d.versions ?? [])).catch(() => setVersions([]))
  }, [itemId, current])

  async function restore(v: V) {
    if (!confirm(`Restore version ${v.version_number}? It becomes a new version; nothing is lost.`)) return
    setBusy(v.id); setError(null)
    const res = await fetch(`/api/library/${itemId}/versions/${v.id}/restore`, { method: 'POST' })
    const data = await res.json().catch(() => ({}))
    setBusy(null)
    if (!res.ok) { setError(data.error || 'Restore failed'); return }
    router.refresh()
  }

  if (!versions) return <p className="text-sm text-gray-400">Loading history…</p>
  return (
    <div>
      <ol className="space-y-2">
        {versions.map(v => (
          <li key={v.id} className="text-sm flex items-start gap-2">
            <span className={`font-mono text-xs px-1.5 py-0.5 rounded ${v.version_number === current ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-600'}`}>
              v{v.version_number}
            </span>
            <div className="flex-1">
              <div className="text-gray-800">{v.change_note || 'No note'}</div>
              <div className="text-xs text-gray-400">{names[v.created_by] ?? 'Team member'} · {new Date(v.created_at).toLocaleString()}</div>
            </div>
            {canRestore && v.version_number !== current && (
              <button onClick={() => restore(v)} disabled={busy !== null} className="text-xs text-amber-700 hover:underline disabled:opacity-50">
                {busy === v.id ? 'Restoring…' : 'Restore'}
              </button>
            )}
          </li>
        ))}
      </ol>
      {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
    </div>
  )
}
