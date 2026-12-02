/**
 * Upload checks: size limit, allowed types, and a content check so a file's
 * real format must match its extension (a renamed .exe is rejected).
 */
export const MAX_FILE_BYTES = 25 * 1024 * 1024

const ALLOWED: Record<string, { mime: string; magic: number[][] }> = {
  pdf:  { mime: 'application/pdf', magic: [[0x25, 0x50, 0x44, 0x46]] },                       // %PDF
  docx: { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', magic: [[0x50, 0x4b, 0x03, 0x04]] },
  xlsx: { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', magic: [[0x50, 0x4b, 0x03, 0x04]] },
  png:  { mime: 'image/png', magic: [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]] },
  jpg:  { mime: 'image/jpeg', magic: [[0xff, 0xd8, 0xff]] },
  jpeg: { mime: 'image/jpeg', magic: [[0xff, 0xd8, 0xff]] },
}

export const ACCEPT_ATTR = '.pdf,.docx,.xlsx,.png,.jpg,.jpeg'

export type FileCheck = { ok: true; mime: string; ext: string } | { ok: false; error: string }

export function checkUpload(filename: string, bytes: Uint8Array): FileCheck {
  if (bytes.length === 0) return { ok: false, error: 'The file is empty.' }
  if (bytes.length > MAX_FILE_BYTES) return { ok: false, error: 'Files can be at most 25 MB.' }
  const ext = filename.toLowerCase().split('.').pop() ?? ''
  const rule = ALLOWED[ext]
  if (!rule) return { ok: false, error: 'Allowed file types: PDF, DOCX, XLSX, PNG, JPG.' }
  const matches = rule.magic.some(sig => sig.every((b, i) => bytes[i] === b))
  if (!matches) return { ok: false, error: `This file is not a real .${ext} file.` }
  return { ok: true, mime: rule.mime, ext }
}

/** Filename safe for storage keys and download headers. */
export function sanitizeFilename(name: string): string {
  const cleaned = name
    .replace(/[/\\]/g, '_')
    .replace(/[^A-Za-z0-9._ -]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(-120)
  return cleaned || 'file'
}

export function storageKey(itemId: string, fileId: string, filename: string): string {
  return `library/${itemId}/${fileId}/${sanitizeFilename(filename).replace(/ /g, '_')}`
}
