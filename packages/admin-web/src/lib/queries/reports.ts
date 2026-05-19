import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'

export interface AdminReport {
  id: string
  targetType: string
  targetId: string
  reason: string
  status: string
  createdAt: string
  reporter: { id: string; name: string }
}

export function useAdminReports(params: { status?: string }) {
  const q = new URLSearchParams()
  if (params.status) q.set('status', params.status)
  return useQuery<{ reports: AdminReport[]; total: number }>({
    queryKey: ['admin', 'reports', params],
    queryFn: () => apiClient(`/admin/reports?${q}`),
  })
}

export function useUpdateReport() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiClient(`/admin/reports/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'reports'] })
    },
  })
}
