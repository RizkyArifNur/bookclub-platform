import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'

export interface KecamatanCount {
  kecamatan: string
  count: number
  lat: number
  lng: number
}

export function useMapData() {
  return useQuery<KecamatanCount[]>({
    queryKey: ['admin', 'map'],
    queryFn: () => apiClient('/admin/map'),
  })
}
