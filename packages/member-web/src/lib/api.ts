const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'
const TOKEN_KEY = 'pustaka_token'

// Dev-only artificial latency so loading skeletons are actually visible
// against a fast local backend. Set NEXT_PUBLIC_MOCK_DELAY_MS in .env.local.
const MOCK_DELAY_MS = process.env.NODE_ENV === 'development'
  ? Number(process.env.NEXT_PUBLIC_MOCK_DELAY_MS ?? 0)
  : 0

type ApiOptions = RequestInit & { skipAuth?: boolean }

export async function apiClient<T = unknown>(
  path: string,
  options: ApiOptions = {}
): Promise<T> {
  const { skipAuth = false, ...fetchOptions } = options

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOptions.headers as Record<string, string> ?? {}),
  }

  if (!skipAuth) {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token) headers['Authorization'] = `Bearer ${token}`
  }

  if (MOCK_DELAY_MS > 0) await new Promise(r => setTimeout(r, MOCK_DELAY_MS))

  const res = await fetch(`${API_BASE}/api/v1${path}`, {
    ...fetchOptions,
    headers,
  })

  if (res.status === 204) return undefined as T
  const data = await res.json()
  if (!res.ok) throw Object.assign(new Error(data.error ?? 'API error'), { status: res.status, data })
  return data as T
}

export const TOKEN_STORAGE_KEY = TOKEN_KEY
