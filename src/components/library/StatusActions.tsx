'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const LABELS: Record<string, { label: string; cls: string }> = {
  submit: { label: 'Submit for review', cls: 'bg-[#07061f] text-white hover:bg-[#1e1b6e]' },
  publish: { label: 'Publish', cls: 'bg-emerald-600 text-white hover:bg-emerald-700' },
  send_back: { label: 'Send back', cls: 'border border-gray-300 text-gray-700 hover:bg-gray-50' },
  archive: { label: 'Archive', cls: 'border border-gray-300 text-gray-700 hover:bg-gray-50' },
  restore_draft: { label: 'Restore to draft', cls: 'border border-gray-300 text-gray-700 hover:bg-gray-50' },
}

export default function StatusActions({ itemId, actions }: { itemId: string; actions: string[] }) {
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [noteFor, setNoteFor] = useState<string | null>(null)
  const [note, setNote] = useState('')

  async function run(action: string, withNote?: string) {
    setBusy(action); setError(null)
    try {
      const res = await fetch(`/api/library/${itemId}/status`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, note: withNote }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not update status')
      setNoteFor(null); setNote('')
      router.refresh()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(null)
    }
  }

  if (actions.length === 0) return null
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {actions.map(a => (
          <button key={a} disabled={busy !== null}
            onClick={() => (a === 'send_back' ? setNoteFor(a) : run(a))}
            className={`px-3 py-2 rounded-lg text-sm font-medium disabled:opacity-50 ${LABELS[a]?.cls}`}>
            {busy === a ? 'Working…' : LABELS[a]?.label ?? a}
          </button>
        ))}
      </div>
      {noteFor && (
        <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 space-y-2">
          <label className="text-sm font-medium text-gray-700" htmlFor="review-note">What needs to change?</label>
          <textarea id="review-note" value={note} onChange={e => setNote(e.target.value)} rows={3}
            className="w-full border border-gray-200 rounded-lg p-2 text-sm" />
          <div className="flex gap-2">
            <button onClick={() => run(noteFor, note)} disabled={!note.trim() || busy !== null}
              className="px-3 py-1.5 rounded-lg text-sm bg-[#07061f] text-white disabled:opacity-50">Send back</button>
            <button onClick={() => { setNoteFor(null); setNote('') }} className="px-3 py-1.5 rounded-lg text-sm text-gray-600">Cancel</button>
          </div>
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}
