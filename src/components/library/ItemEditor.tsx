'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import MarkdownPreview from './MarkdownPreview'
import { LIBRARY_CATEGORIES, JURISDICTIONS, ITEM_TYPE_LABELS, isLegacyCategory, categoryLabel } from '@/lib/library/categories'

export interface EditorInitial {
  id?: string
  version_number?: number
  title: string
  summary: string
  item_type: string
  category: string
  jurisdiction: string
  tags: string[]
  body_md: string
}

const field = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400'
const label = 'block text-sm font-medium text-gray-700 mb-1'

export default function ItemEditor({ initial }: { initial: EditorInitial }) {
  const router = useRouter()
  const isNew = !initial.id
  const [f, setF] = useState(initial)
  const [tagText, setTagText] = useState(initial.tags.join(', '))
  const [changeNote, setChangeNote] = useState('')
  const [tab, setTab] = useState<'write' | 'preview'>('write')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const set = <K extends keyof EditorInitial>(k: K, v: EditorInitial[K]) => setF(prev => ({ ...prev, [k]: v }))

  async function save() {
    setSaving(true); setError(null)
    const tags = tagText.split(',').map(t => t.trim()).filter(Boolean)
    const payload = {
      title: f.title, summary: f.summary || null, item_type: f.item_type, category: f.category,
      jurisdiction: f.jurisdiction, tags, body_md: f.body_md, change_note: changeNote || null,
      ...(isNew ? {} : { base_version: f.version_number }),
    }
    try {
      const res = await fetch(isNew ? '/api/library' : `/api/library/${f.id}`, {
        method: isNew ? 'POST' : 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Save failed')
      router.push(`/library/${data.item.slug}`)
      router.refresh()
    } catch (e) {
      setError((e as Error).message)
      setSaving(false)
    }
  }

  return (
    <form className="space-y-5" onSubmit={e => { e.preventDefault(); save() }}>
      <div>
        <label className={label} htmlFor="title">Title</label>
        <input id="title" required minLength={3} maxLength={200} className={field} value={f.title} onChange={e => set('title', e.target.value)} />
      </div>
      <div>
        <label className={label} htmlFor="summary">Summary</label>
        <textarea id="summary" rows={2} maxLength={1000} className={field} value={f.summary} onChange={e => set('summary', e.target.value)} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={label} htmlFor="type">Type</label>
          <select id="type" className={field} value={f.item_type} onChange={e => set('item_type', e.target.value)}>
            {Object.entries(ITEM_TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="category">Category</label>
          <select id="category" className={field} value={f.category} onChange={e => set('category', e.target.value)}>
            {isLegacyCategory(f.category) && <option value={f.category}>{categoryLabel(f.category)}</option>}
            {LIBRARY_CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="jurisdiction">State</label>
          <select id="jurisdiction" className={field} value={f.jurisdiction} onChange={e => set('jurisdiction', e.target.value)}>
            {JURISDICTIONS.map(j => <option key={j.code} value={j.code}>{j.label}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className={label} htmlFor="tags">Tags <span className="font-normal text-gray-400">(comma separated)</span></label>
        <input id="tags" className={field} value={tagText} onChange={e => setTagText(e.target.value)} placeholder="police, photos, supplements" />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className={label}>Content <span className="font-normal text-gray-400">(Markdown)</span></span>
          <div className="flex text-xs border border-gray-200 rounded-lg overflow-hidden">
            {(['write', 'preview'] as const).map(t => (
              <button type="button" key={t} onClick={() => setTab(t)}
                className={`px-3 py-1 ${tab === t ? 'bg-gray-100 font-medium text-gray-900' : 'text-gray-500'}`}>
                {t === 'write' ? 'Write' : 'Preview'}
              </button>
            ))}
          </div>
        </div>
        {tab === 'write' ? (
          <textarea rows={18} className={`${field} font-mono`} value={f.body_md} onChange={e => set('body_md', e.target.value)}
            placeholder={'## Purpose\n\n## Steps\n1. ...'} />
        ) : (
          <div className="border border-gray-200 rounded-lg p-4 min-h-[18rem] bg-white"><MarkdownPreview body={f.body_md} /></div>
        )}
      </div>
      <div>
        <label className={label} htmlFor="note">What changed? <span className="font-normal text-gray-400">(optional)</span></label>
        <input id="note" maxLength={500} className={field} value={changeNote} onChange={e => setChangeNote(e.target.value)}
          placeholder={isNew ? 'First draft' : 'Added VIN plate photo requirement'} />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-[#063456] text-white text-sm font-medium disabled:opacity-50">
          {saving ? 'Saving…' : isNew ? 'Create draft' : 'Save'}
        </button>
        <button type="button" onClick={() => router.back()} className="px-4 py-2 rounded-lg text-sm text-gray-600">Cancel</button>
      </div>
      {!isNew && <p className="text-xs text-gray-400">Files are attached from the item page after saving.</p>}
    </form>
  )
}
