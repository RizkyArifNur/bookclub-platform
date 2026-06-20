import { describe, it, expect } from 'bun:test'
import { isHeic, validateImageFile } from './imageUtils'

function makeFile(name: string, type: string, sizeBytes: number): File {
  return new File([new Uint8Array(sizeBytes)], name, { type })
}

describe('validateImageFile', () => {
  it('accepts a JPEG under 10 MB', () => {
    const file = makeFile('photo.jpg', 'image/jpeg', 5 * 1024 * 1024)
    expect(validateImageFile(file)).toEqual({ valid: true })
  })

  it('accepts a WebP under 10 MB', () => {
    const file = makeFile('photo.webp', 'image/webp', 1 * 1024 * 1024)
    expect(validateImageFile(file)).toEqual({ valid: true })
  })

  it('rejects a file over 10 MB', () => {
    const file = makeFile('big.jpg', 'image/jpeg', 11 * 1024 * 1024)
    const result = validateImageFile(file)
    expect(result.valid).toBe(false)
    if (!result.valid) expect(result.error).toContain('10 MB')
  })

  it('rejects exactly 10 MB + 1 byte', () => {
    const file = makeFile('edge.jpg', 'image/jpeg', 10 * 1024 * 1024 + 1)
    expect(validateImageFile(file).valid).toBe(false)
  })

  it('accepts exactly 10 MB', () => {
    const file = makeFile('exact.jpg', 'image/jpeg', 10 * 1024 * 1024)
    expect(validateImageFile(file).valid).toBe(true)
  })

  it('rejects a PDF', () => {
    const file = makeFile('doc.pdf', 'application/pdf', 1024)
    const result = validateImageFile(file)
    expect(result.valid).toBe(false)
    if (!result.valid) expect(result.error).toContain('bukan gambar')
  })

  it('rejects a file with empty type', () => {
    const file = makeFile('unknown', '', 1024)
    expect(validateImageFile(file).valid).toBe(false)
  })

  it('accepts a HEIC file by mime type', () => {
    const file = makeFile('photo.heic', 'image/heic', 5 * 1024 * 1024)
    expect(validateImageFile(file)).toEqual({ valid: true })
  })

  it('accepts a HEIC file with empty mime type, detected by extension', () => {
    const file = makeFile('IMG_1234.HEIC', '', 5 * 1024 * 1024)
    expect(validateImageFile(file)).toEqual({ valid: true })
  })
})

describe('isHeic', () => {
  it('detects image/heic mime type', () => {
    expect(isHeic(makeFile('photo.heic', 'image/heic', 1024))).toBe(true)
  })

  it('detects image/heif mime type', () => {
    expect(isHeic(makeFile('photo.heif', 'image/heif', 1024))).toBe(true)
  })

  it('detects .heic extension when mime type is empty', () => {
    expect(isHeic(makeFile('IMG_1234.HEIC', '', 1024))).toBe(true)
  })

  it('does not flag a regular JPEG', () => {
    expect(isHeic(makeFile('photo.jpg', 'image/jpeg', 1024))).toBe(false)
  })
})
