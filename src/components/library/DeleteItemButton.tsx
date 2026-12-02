'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'

export default function DeleteItemButton({ itemId, title }: { itemId: string; title: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function remove() {
    if (!confirm(`Delete "${title}" and all its versions and files? This cannot be undone.`)) return
    setBusy(true); setError(null)
    const res = await fetch(`/api/library/${itemId}`, { method: 'DELETE' })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error || 'Delete failed'); setBusy(false); return
    }
    router.push('/library'); router.refresh()
  }

  return (
    <div>
      <button onClick={remove} disabled={busy} className="inline-flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700 disabled:opacity-50">
        <Trash2 className="w-4 h-4" /> {busy ? 'Deleting…' : 'Delete item'}
      </button>
      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
    </div>
  )
}
