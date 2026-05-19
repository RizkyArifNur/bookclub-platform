import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'

export interface AdminUser {
  id: string
  name: string
  email: string
  kecamatan: string | null
  role: string
  status: string
  createdAt: string
  _count: { stories: number; bookReads: number; eventRsvps: number }
}

export interface AdminUserDetail extends AdminUser {
  bio: string | null
  avatarUrl: string | null
  adminActions: Array<{
    id: string
    action: string
    reason: string | null
    createdAt: string
    admin: { name: string }
  }>
}

export function useAdminUsers(params: { status?: string; page?: number }) {
  const q = new URLSearchParams()
  if (params.status) q.set('status', params.status)
  if (params.page) q.set('page', String(params.page))
  return useQuery<{ users: AdminUser[]; total: number; pages: number }>({
    queryKey: ['admin', 'users', params],
    queryFn: () => apiClient(`/admin/users?${q}`),
  })
}

export function useAdminUserDetail(id: string) {
  return useQuery<AdminUserDetail>({
    queryKey: ['admin', 'users', id],
    queryFn: () => apiClient(`/admin/users/${id}`),
    enabled: !!id,
  })
}

export function useUpdateUserStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: string; reason?: string }) =>
      apiClient(`/admin/users/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reason }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
  })
}
