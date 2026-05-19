'use client'
import { useEffect, useRef } from 'react'
import type { KecamatanCount } from '@/lib/queries/map'

const KECAMATAN_COORDS: Record<string, [number, number]> = {
  'Jepara':         [-6.5886, 110.6681],
  'Tahunan':        [-6.6211, 110.6736],
  'Mlonggo':        [-6.5281, 110.6586],
  'Pakis Aji':      [-6.5983, 110.7189],
  'Batealit':       [-6.6639, 110.7028],
  'Pecangaan':      [-6.7128, 110.7406],
  'Welahan':        [-6.7511, 110.7511],
  'Mayong':         [-6.7139, 110.7756],
  'Nalumsari':      [-6.7497, 110.7806],
  'Kalinyamatan':   [-6.6925, 110.7917],
  'Kembang':        [-6.5083, 110.7250],
  'Bangsri':        [-6.5572, 110.7731],
  'Kedung':         [-6.8017, 110.7567],
  'Donorojo':       [-6.4872, 110.8047],
  'Keling':         [-6.5033, 110.8283],
  'Karimunjawa':    [-5.8694, 110.4381],
}

export function JeparaMap({ data }: { data: KecamatanCount[] }) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<ReturnType<typeof import('leaflet')['map']> | null>(null)

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const L = require('leaflet') as typeof import('leaflet')

    delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    })

    const map = L.map(mapRef.current, {
      center: [-6.65, 110.73],
      zoom: 10,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
    }).addTo(map)

    mapInstanceRef.current = map

    const maxCount = Math.max(...data.map(d => d.count), 1)

    data.forEach(item => {
      const coords = KECAMATAN_COORDS[item.kecamatan]
      if (!coords) return

      const radius = 8 + (item.count / maxCount) * 32
      const opacity = 0.3 + (item.count / maxCount) * 0.5

      L.circleMarker(coords, {
        radius,
        fillColor: '#8b3a2a',
        color: '#5a1a0a',
        weight: 1,
        opacity: 0.8,
        fillOpacity: opacity,
      })
        .addTo(map)
        .bindPopup(
          `<b style="font-family: serif">${item.kecamatan}</b><br/>${item.count} anggota`,
        )
    })

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [data])

  return (
    <div
      ref={mapRef}
      style={{ width: '100%', height: '100%', background: '#e8d8c4' }}
    />
  )
}
