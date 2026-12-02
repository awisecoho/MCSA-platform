'use client'

import { useState } from 'react'

export default function StaffToggle({ userId, initial, locked }: { userId: string; initial: boolean; locked?: boolean }) {
  const [on, setOn] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function toggle() {
    setBusy(true); setError(null)
    const res = await fetch(`/api/admin/library-team/${userId}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ staff: !on }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) { setError(data.error || 'Failed'); return }
    setOn(data.staff)
  }

  if (locked) return <span className="text-xs text-gray-400">Admin (always has access)</span>
  return (
    <div className="flex items-center gap-2">
      {error && <span className="text-xs text-red-600">{error}</span>}
      <button role="switch" aria-checked={on} onClick={toggle} disabled={busy}
        className={`relative w-11 h-6 rounded-full transition-colors disabled:opacity-50 ${on ? 'bg-emerald-500' : 'bg-gray-300'}`}>
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${on ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  )
}
