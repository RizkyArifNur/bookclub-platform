import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../api'

export type EventRsvp = { bookToBring?: string | null; departureKecamatan?: string | null; createdAt: string }

export type Event = {
  id: string; title: string; description: string; location: string | null
  posterUrl?: string; startTime: string; maxRsvp?: number; status: string
  createdBy: { id: string; name: string }
  _count: { rsvps: number }
  myRsvp: EventRsvp | null
}

export const eventKeys = {
  all:      () => ['events'] as const,
  upcoming: () => ['events', 'upcoming'] as const,
  past:     () => ['events', 'past'] as const,
  detail:   (id: string) => ['events', id] as const,
}

export function useEvents() {
  return useQuery({ queryKey: eventKeys.upcoming(), queryFn: () => apiClient<Event[]>('/events?status=upcoming') })
}

export function usePastEvents() {
  return useQuery({ queryKey: eventKeys.past(), queryFn: () => apiClient<Event[]>('/events?status=past') })
}

export function useEvent(id: string) {
  return useQuery({ queryKey: eventKeys.detail(id), queryFn: () => apiClient<Event>(`/events/${id}`) })
}

export function useRsvp() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; bookToBring?: string; departureKecamatan?: string }) =>
      apiClient(`/events/${id}/rsvp`, { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: (_, { id }) => qc.invalidateQueries({ queryKey: eventKeys.detail(id) }),
  })
}

export function useCancelRsvp() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => apiClient(`/events/${id}/rsvp`, { method: 'DELETE' }),
    onSuccess: (_, id) => qc.invalidateQueries({ queryKey: eventKeys.detail(id) }),
  })
}
