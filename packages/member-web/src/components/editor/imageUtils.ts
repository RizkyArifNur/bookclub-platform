const MAX_SIZE = 10 * 1024 * 1024
const HEIC_EXTENSION = /\.(heic|heif)$/i

export type ValidationResult = { valid: true } | { valid: false; error: string }

export function isHeic(file: File): boolean {
  return file.type === 'image/heic' || file.type === 'image/heif' || HEIC_EXTENSION.test(file.name)
}

export function validateImageFile(file: File): ValidationResult {
  if (!file.type.startsWith('image/') && !isHeic(file)) {
    return { valid: false, error: `${file.name} bukan gambar` }
  }
  if (file.size > MAX_SIZE) {
    return { valid: false, error: `${file.name} melebihi 10 MB` }
  }
  return { valid: true }
}
