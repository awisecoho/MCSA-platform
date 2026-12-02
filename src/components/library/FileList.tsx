import { FileText, Download } from 'lucide-react'
import type { LibraryFile } from '@/types/library'

function size(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export default function FileList({ files }: { files: LibraryFile[] }) {
  if (files.length === 0) return <p className="text-sm text-gray-400">No files attached.</p>
  return (
    <ul className="divide-y divide-gray-100 border border-gray-200 rounded-lg bg-white">
      {files.map(f => (
        <li key={f.id} className="flex items-center gap-3 px-3 py-2.5">
          <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <span className="flex-1 text-sm text-gray-800 truncate">{f.filename}</span>
          <span className="text-xs text-gray-400">{size(f.size_bytes)}</span>
          <a href={`/api/library/files/${f.id}`} className="text-gray-500 hover:text-amber-700" aria-label={`Download ${f.filename}`}>
            <Download className="w-4 h-4" />
          </a>
        </li>
      ))}
    </ul>
  )
}
