import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../api'
import { useAuth } from '../auth'

export const userKeys = {
  me:        () => ['users', 'me'] as const,
  meStories: () => ['users', 'me', 'stories'] as const,
  profile:   (id: string) => ['users', id] as const,
  shelf:     (id: string) => ['users', id, 'shelf'] as const,
  myBooks:   () => ['users', 'me', 'books'] as const,
}

export function useMe() {
  const { token } = useAuth()
  return useQuery({ queryKey: userKeys.me(), queryFn: () => apiClient<any>('/users/me'), enabled: !!token })
}

export function useUserProfile(id: string) {
  return useQuery({ queryKey: userKeys.profile(id), queryFn: () => apiClient<any>(`/users/${id}`) })
}

export function useUserShelf(id: string) {
  return useQuery({ queryKey: userKeys.shelf(id), queryFn: () => apiClient<any>(`/users/${id}/shelf`) })
}

export function useMeStories() {
  return useQuery({ queryKey: userKeys.meStories(), queryFn: () => apiClient<any[]>('/users/me/stories') })
}

export function useMyBooks() {
  return useQuery({ queryKey: userKeys.myBooks(), queryFn: () => apiClient<any[]>('/users/me/books') })
}

export function useAddBook() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { title: string; author?: string; rating?: number; year?: number }) =>
      apiClient('/users/me/books', { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.myBooks() }),
  })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { name?: string; bio?: string; kecamatan?: string }) =>
      apiClient('/users/me', { method: 'PATCH', body: JSON.stringify(body) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.me() }),
  })
}

export function useDeleteBook() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => apiClient(`/users/me/books/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.myBooks() }),
  })
}

export function useFollow(targetId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => apiClient(`/users/${targetId}/follow`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.profile(targetId) }),
  })
}

export function useMarkOnboarded() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => apiClient('/users/me/onboard', { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.me() }),
  })
}
