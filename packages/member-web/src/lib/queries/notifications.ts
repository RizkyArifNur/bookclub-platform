import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../api'
import { useAuth } from '../auth'

export const notifKeys = { all: () => ['notifications'] as const }

export function useNotifications() {
  const { user } = useAuth()
  return useQuery({
    queryKey:       notifKeys.all(),
    queryFn:        () => apiClient<any[]>('/notifications'),
    refetchInterval: 30_000,
    enabled:        !!user,
  })
}

export function useMarkAllRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => apiClient('/notifications/read-all', { method: 'PATCH' }),
    onSuccess:  () => qc.invalidateQueries({ queryKey: notifKeys.all() }),
  })
}
