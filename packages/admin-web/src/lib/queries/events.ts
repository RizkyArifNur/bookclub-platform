import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'

export interface EventRsvp {
  id: string
  bookToBring: string | null
  departureKecamatan: string | null
  createdAt: string
  user: { id: string; name: string; kecamatan: string | null; avatarUrl: string | null }
}

export interface AdminEvent {
  id: string
  title: string
  description: string
  location?: string | null
  posterUrl?: string | null
  startTime: string
  maxRsvp?: number | null
  status: string
  createdAt: string
  _count: { rsvps: number }
}

export function useAdminEvents() {
  return useQuery<AdminEvent[]>({
    queryKey: ['admin', 'events'],
    queryFn: () => apiClient('/admin/events'),
  })
}

export function useAdminEvent(id: string) {
  return useQuery<AdminEvent>({
    queryKey: ['admin', 'events', id],
    queryFn: () => apiClient(`/admin/events/${id}`),
    enabled: !!id,
  })
}

export function useCreateEvent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<AdminEvent, 'id' | 'createdAt' | '_count'>) =>
      apiClient('/admin/events', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'events'] }),
  })
}

export function useUpdateEvent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AdminEvent> }) =>
      apiClient(`/admin/events/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'events'] }),
  })
}

export function useEventRsvps(id: string) {
  return useQuery<EventRsvp[]>({
    queryKey: ['admin', 'events', id, 'rsvps'],
    queryFn: () => apiClient(`/events/${id}/rsvps`),
    enabled: !!id,
  })
}

export function useDeleteEvent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiClient(`/admin/events/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'events'] }),
  })
}
