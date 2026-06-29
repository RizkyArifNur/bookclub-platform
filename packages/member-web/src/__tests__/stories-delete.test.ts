import { describe, it, expect, beforeEach, vi } from 'vitest'
import { apiClient } from '../lib/api'

describe('delete story API call', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
    localStorage.clear()
  })

  it('sends DELETE to /stories/:id with auth header', async () => {
    localStorage.setItem('pustaka_token', 'test-jwt')
    const mockFetch = vi.fn().mockResolvedValue(
      new Response('{"ok":true}', { status: 200 })
    )
    vi.stubGlobal('fetch', mockFetch)

    await apiClient('/stories/abc123', { method: 'DELETE' })

    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toContain('/stories/abc123')
    expect(options.method).toBe('DELETE')
    expect(options.headers.Authorization).toBe('Bearer test-jwt')
  })
})
