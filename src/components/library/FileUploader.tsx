'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Upload } from 'lucide-react'
import { ACCEPT_ATTR, MAX_FILE_BYTES } from '@/lib/library/files'

export default function FileUploader({ itemId }: { itemId: string }) {
  const router = useRouter()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function upload(file: File) {
    setError(null)
    if (file.size > MAX_FILE_BYTES) { setError('Files can be at most 25 MB.'); return }
    setBusy(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await fetch(`/api/library/${itemId}/files`, { method: 'POST', body: form })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Upload failed')
      router.refresh()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  return (
    <div>
      <input ref={input} type="file" accept={ACCEPT_ATTR} className="hidden"
        onChange={e => e.target.files?.[0] && upload(e.target.files[0])} />
      <button type="button" disabled={busy} onClick={() => input.current?.click()}
        className="inline-flex items-center gap-2 px-3 py-2 border border-dashed border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50">
        <Upload className="w-4 h-4" /> {busy ? 'Uploading…' : 'Attach a file'}
      </button>
      <p className="text-xs text-gray-400 mt-1">PDF, DOCX, XLSX, PNG or JPG, up to 25 MB.</p>
      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
    </div>
  )
}
