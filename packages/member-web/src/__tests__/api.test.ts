import { describe, it, expect, beforeEach, vi } from 'vitest'
import { apiClient } from '../lib/api'

describe('apiClient', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
    localStorage.clear()
  })

  it('adds Authorization header when token exists', async () => {
    localStorage.setItem('pustaka_token', 'test-jwt')
    const mockFetch = vi.fn().mockResolvedValue(new Response('{"ok":true}', { status: 200 }))
    vi.stubGlobal('fetch', mockFetch)

    await apiClient('/health')

    const [, options] = mockFetch.mock.calls[0]
    expect(options.headers.Authorization).toBe('Bearer test-jwt')
  })

  it('does not add Authorization when no token', async () => {
    const mockFetch = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }))
    vi.stubGlobal('fetch', mockFetch)

    await apiClient('/health')

    const [, options] = mockFetch.mock.calls[0]
    expect(options.headers.Authorization).toBeUndefined()
  })
})
