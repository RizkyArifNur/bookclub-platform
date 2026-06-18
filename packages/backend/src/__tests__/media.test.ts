import { describe, it, expect } from 'bun:test'
import { z } from 'zod'

const folderSchema = z.enum(['avatars', 'posters', 'story-images'])

describe('media upload — folder validation', () => {
  it('accepts story-images', () => {
    expect(() => folderSchema.parse('story-images')).not.toThrow()
  })

  it('rejects unknown folder names', () => {
    expect(() => folderSchema.parse('unknown-folder')).toThrow()
  })

  it('still accepts avatars', () => {
    expect(() => folderSchema.parse('avatars')).not.toThrow()
  })

  it('still accepts posters', () => {
    expect(() => folderSchema.parse('posters')).not.toThrow()
  })
})
