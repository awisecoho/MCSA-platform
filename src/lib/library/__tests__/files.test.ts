import { describe, it, expect } from 'vitest'
import { checkUpload, sanitizeFilename, storageKey, MAX_FILE_BYTES } from '../files'

const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31])
const exe = new Uint8Array([0x4d, 0x5a, 0x90, 0x00])

describe('upload checks', () => {
  it('accepts a real PDF', () => {
    expect(checkUpload('Report.PDF', pdf)).toEqual({ ok: true, mime: 'application/pdf', ext: 'pdf' })
  })

  it('rejects a renamed executable', () => {
    expect(checkUpload('report.pdf', exe).ok).toBe(false)
  })

  it('rejects disallowed extensions', () => {
    expect(checkUpload('virus.exe', exe).ok).toBe(false)
    expect(checkUpload('notes.txt', new Uint8Array([0x61])).ok).toBe(false)
  })

  it('rejects files over 25 MB and empty files', () => {
    const big = new Uint8Array(MAX_FILE_BYTES + 1); big.set(pdf)
    expect(checkUpload('big.pdf', big).ok).toBe(false)
    expect(checkUpload('empty.pdf', new Uint8Array()).ok).toBe(false)
  })

  it('cleans filenames and builds keys', () => {
    expect(sanitizeFilename('../../etc/pass wd?.pdf')).toBe('.._.._etc_pass wd.pdf')
    expect(storageKey('item', 'file', 'My Report.pdf')).toBe('library/item/file/My_Report.pdf')
  })
})
