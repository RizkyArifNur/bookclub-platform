const MAX_SIZE = 10 * 1024 * 1024

export type ValidationResult = { valid: true } | { valid: false; error: string }

export function validateImageFile(file: File): ValidationResult {
  if (!file.type.startsWith('image/')) {
    return { valid: false, error: `${file.name} bukan gambar` }
  }
  if (file.size > MAX_SIZE) {
    return { valid: false, error: `${file.name} melebihi 10 MB` }
  }
  return { valid: true }
}
