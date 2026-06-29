import { useQuery, useMutation, useInfiniteQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../api'

export type Story = {
  id: string; title: string; content: Record<string, unknown>; type: string; status: string
  visibility: 'PUBLIC' | 'INTERNAL'; isAnonymous: boolean; isOwnedByMe: boolean
  readMinutes: number; publishedAt: string | null; createdAt: string
  author: { id: string | null; name: string; avatarUrl?: string | null; kecamatan?: string | null }
  _count: { reactions: number; comments: number; highlights: number }
}

export const storyKeys = {
  all:               ()                 => ['stories'] as const,
  feed:              ()                 => ['stories', 'feed'] as const,
  detail:            (id: string)       => ['stories', id] as const,
  highlights:        (id: string)       => ['stories', id, 'highlights'] as const,
  comments:          (id: string)       => ['stories', id, 'comments'] as const,
  highlightComments: (hid: string)      => ['highlights', hid, 'comments'] as const,
}

export function useStoriesFeed() {
  return useInfiniteQuery({
    queryKey:       storyKeys.feed(),
    queryFn:        ({ pageParam }) =>
      apiClient<{ stories: Story[]; nextCursor: string | null }>(
        `/stories${pageParam ? `?cursor=${pageParam}` : ''}`
      ),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  })
}

export function useStory(id: string) {
  return useQuery({
    queryKey: storyKeys.detail(id),
    queryFn:  () => apiClient<Story>(`/stories/${id}`),
  })
}

export function useStoryHighlights(storyId: string) {
  return useQuery({
    queryKey: storyKeys.highlights(storyId),
    queryFn:  () => apiClient<any[]>(`/stories/${storyId}/highlights`),
  })
}

export function useStoryComments(storyId: string) {
  return useQuery({
    queryKey: storyKeys.comments(storyId),
    queryFn:  () => apiClient<any[]>(`/stories/${storyId}/comments`),
  })
}

export function useCreateStory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { title: string; content: Record<string, unknown>; type: string; visibility?: 'PUBLIC' | 'INTERNAL'; isAnonymous?: boolean }) =>
      apiClient<Story>('/stories', { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: storyKeys.feed() }),
  })
}

export function usePublishStory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiClient<Story>(`/stories/${id}/publish`, { method: 'POST' }),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: storyKeys.detail(id) })
      qc.invalidateQueries({ queryKey: storyKeys.feed() })
    },
  })
}

export function useUpdateStory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; title?: string; content?: Record<string, unknown>; type?: string; visibility?: 'PUBLIC' | 'INTERNAL'; isAnonymous?: boolean }) =>
      apiClient<Story>(`/stories/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: storyKeys.detail(id) })
      qc.invalidateQueries({ queryKey: storyKeys.feed() })
    },
  })
}

export function useReactToStory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiClient<{ reacted: boolean }>(`/stories/${id}/react`, { method: 'POST' }),
    onSuccess: (_, id) => qc.invalidateQueries({ queryKey: storyKeys.detail(id) }),
  })
}

export function useMarkRead() {
  return useMutation({
    mutationFn: (id: string) =>
      apiClient(`/stories/${id}/read`, { method: 'POST' }),
  })
}

export function useCreateHighlight() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ storyId, ...body }: { storyId: string; startOffset: number; endOffset: number; text: string }) =>
      apiClient(`/stories/${storyId}/highlights`, { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: (_, { storyId }) => qc.invalidateQueries({ queryKey: storyKeys.highlights(storyId) }),
  })
}

export function useCreateStoryComment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ storyId, ...body }: { storyId: string; content?: string; reaction?: string; parentId?: string }) =>
      apiClient(`/stories/${storyId}/comments`, { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: (_, { storyId }) => qc.invalidateQueries({ queryKey: storyKeys.comments(storyId) }),
  })
}

export function useHighlightComments(storyId: string, highlightId: string | null) {
  return useQuery({
    queryKey: storyKeys.highlightComments(highlightId ?? ''),
    queryFn:  () => apiClient<any[]>(`/stories/${storyId}/highlights/${highlightId}/comments`),
    enabled:  !!highlightId,
  })
}

export function useCreateHighlightComment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ storyId, highlightId, ...body }: { storyId: string; highlightId: string; content?: string; reaction?: string; parentId?: string }) =>
      apiClient(`/stories/${storyId}/highlights/${highlightId}/comments`, { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: (_, { storyId, highlightId }) => {
      qc.invalidateQueries({ queryKey: storyKeys.highlights(storyId) })
      qc.invalidateQueries({ queryKey: storyKeys.highlightComments(highlightId) })
    },
  })
}

export function useReportStory() {
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiClient(`/stories/${id}/report`, { method: 'POST', body: JSON.stringify({ reason }) }),
  })
}

export function useReportComment() {
  return useMutation({
    mutationFn: ({ storyId, commentId, reason }: { storyId: string; commentId: string; reason: string }) =>
      apiClient(`/stories/${storyId}/comments/${commentId}/report`, { method: 'POST', body: JSON.stringify({ reason }) }),
  })
}

export function useDeleteStory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiClient(`/stories/${id}`, { method: 'DELETE' }),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: storyKeys.feed() })
      qc.removeQueries({ queryKey: storyKeys.detail(id) })
    },
  })
}
