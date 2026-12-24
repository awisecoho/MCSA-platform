'use client'

import { useState } from 'react'
import { Copy, Check, Link2Off, Plus } from 'lucide-react'
import type { ClientLink } from '@/lib/client-links/repo'
import { DEFAULT_EXPIRY_DAYS, EXPIRY_CHOICES, linkState, samplePath, type LinkState } from '@/lib/client-links/rules'

const STATE_STYLE: Record<LinkState, { label: string; className: string }> = {
  active: { label: 'Working', className: 'bg-emerald-100 text-emerald-700' },
  expired: { label: 'Expired', className: 'bg-gray-100 text-gray-500' },
  'turned-off': { label: 'Turned off', className: 'bg-red-100 text-red-600' },
}

function formatDate(value: string | null): string {
  if (!value) return ''
  return new Date(value).toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'America/New_York' })
}

function fullLink(token: string): string {
  return `${window.location.origin}${samplePath(token)}`
}

export default function ClientLinksManager({ initialLinks }: { initialLinks: ClientLink[] }) {
  const [links, setLinks] = useState(initialLinks)
  const [label, setLabel] = useState('')
  const [days, setDays] = useState<string>(String(DEFAULT_EXPIRY_DAYS))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  async function create(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/client-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label, days: days === 'none' ? null : Number(days) }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'The link could not be made.')
      setLinks(prev => [data.link, ...prev])
      setLabel('')
      await copy(data.link)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The link could not be made.')
    } finally {
      setBusy(false)
    }
  }

  async function copy(link: ClientLink) {
    try {
      await navigator.clipboard.writeText(fullLink(link.token))
      setCopied(link.id)
      setTimeout(() => setCopied(c => (c === link.id ? null : c)), 2000)
    } catch {
      window.prompt('Copy this link:', fullLink(link.token))
    }
  }

  async function turnOff(link: ClientLink) {
    if (!confirm(`Turn off the link for ${link.label}? It stops working right away.`)) return
    const res = await fetch(`/api/admin/client-links/${link.id}`, { method: 'DELETE' })
    if (res.ok) setLinks(prev => prev.map(l => (l.id === link.id ? { ...l, revoked_at: new Date().toISOString() } : l)))
    else setError('The link could not be turned off.')
  }

  return (
    <div className="space-y-5">
      <form onSubmit={create} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap items-end gap-3">
        <label className="flex-1 min-w-[220px] text-sm">
          <span className="block text-gray-700 mb-1">Client</span>
          <input
            value={label}
            onChange={e => setLabel(e.target.value)}
            maxLength={120}
            required
            placeholder="For example, Town of Bath DPW"
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          />
        </label>
        <label className="text-sm">
          <span className="block text-gray-700 mb-1">Works for</span>
          <select value={days} onChange={e => setDays(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2">
            {EXPIRY_CHOICES.map(c => (
              <option key={c.label} value={c.days === null ? 'none' : String(c.days)}>{c.label}</option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={busy} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#07061f] text-white text-sm font-medium hover:bg-[#1e1b6e] disabled:opacity-50">
          <Plus className="w-4 h-4" /> Make link
        </button>
        <p className="w-full text-xs text-gray-500">The new link is copied so you can paste it into your message to the client.</p>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {links.length === 0 ? (
        <p className="text-sm text-gray-500">No links yet.</p>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
          {links.map(link => {
            const state = linkState(link)
            const style = STATE_STYLE[state]
            return (
              <div key={link.id} className="p-4 flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-[200px]">
                  <p className="font-medium text-gray-900">{link.label}</p>
                  <p className="text-xs text-gray-500">
                    Made {formatDate(link.created_at)}
                    {link.expires_at ? ` · works until ${formatDate(link.expires_at)}` : ' · no end date'}
                    {` · opened ${link.view_count} ${link.view_count === 1 ? 'time' : 'times'}`}
                    {link.last_viewed_at ? `, last ${formatDate(link.last_viewed_at)}` : ''}
                  </p>
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${style.className}`}>{style.label}</span>
                {state === 'active' && (
                  <>
                    <button onClick={() => copy(link)} className="inline-flex items-center gap-1 text-sm text-gray-700 hover:text-[#07061f]">
                      {copied === link.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      {copied === link.id ? 'Copied' : 'Copy'}
                    </button>
                    <button onClick={() => turnOff(link)} className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-700">
                      <Link2Off className="w-4 h-4" /> Turn off
                    </button>
                  </>
                )}
              </div>
            )
          })}
        </div>
      )}
      <p className="text-xs text-gray-500">
        The open count includes previews that some email and chat apps load when a link is pasted, so it can run a little high.
      </p>
    </div>
  )
}
