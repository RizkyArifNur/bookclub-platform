import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'

export interface AdminStory {
  id: string
  title: string
  type: string
  status: string
  publishedAt: string | null
  createdAt: string
  author: { id: string; name: string; kecamatan: string | null }
  _count: { reports: number; storyReactions: number; highlights: number }
}

export function useAdminStories(params: { status?: string; page?: number }) {
  const q = new URLSearchParams()
  if (params.status) q.set('status', params.status)
  if (params.page) q.set('page', String(params.page))
  return useQuery<{ stories: AdminStory[]; total: number; pages: number }>({
    queryKey: ['admin', 'stories', params],
    queryFn: () => apiClient(`/admin/stories?${q}`),
  })
}

export function useAdminStory(id: string) {
  return useQuery<AdminStory & { content: Record<string, unknown> }>({
    queryKey: ['admin', 'stories', id],
    queryFn: () => apiClient(`/admin/stories/${id}`),
    enabled: !!id,
  })
}

export function useUpdateStoryStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiClient(`/admin/stories/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'stories'] })
      qc.invalidateQueries({ queryKey: ['admin', 'reports'] })
    },
  })
}
