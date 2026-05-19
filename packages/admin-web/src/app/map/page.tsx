'use client'
import dynamic from 'next/dynamic'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { useMapData } from '@/lib/queries/map'

const JeparaMap = dynamic(
  () => import('@/components/JeparaMap').then(m => m.JeparaMap),
  { ssr: false, loading: () => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
      <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
        Memuat peta…
      </p>
    </div>
  )},
)

function HeatmapPage() {
  const { data, isLoading } = useMapData()

  const sorted = [...(data ?? [])].sort((a, b) => b.count - a.count)

  return (
    <AdminShell breadcrumb="Pengelolaan · Peta Jepara">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20, height: 'calc(100vh - 56px - 48px - 48px)' }}>
        {/* Map */}
        <div style={{ border: '0.5px solid var(--ink)', overflow: 'hidden', position: 'relative' }}>
          {!isLoading && data && <JeparaMap data={data} />}
          {isLoading && (
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              height: '100%', fontFamily: 'var(--font-body)', fontStyle: 'italic',
              color: 'var(--ink-mute)',
            }}>
              Memuat…
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{
          background: 'var(--paper-2)', border: '0.5px solid var(--ink)',
          overflow: 'auto',
        }}>
          <div style={{ padding: '16px 18px', borderBottom: '0.5px solid var(--ink)' }}>
            <div className="smallcaps" style={{ marginBottom: 4 }}>Sebaran Anggota</div>
            <div className="masthead" style={{ fontSize: 20 }}>Per Kecamatan</div>
          </div>
          <div style={{ padding: '8px 0' }}>
            {sorted.map((item, i) => (
              <div key={item.kecamatan} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '8px 18px',
                borderBottom: i < sorted.length - 1 ? '0.5px solid var(--border)' : 'none',
              }}>
                <div style={{
                  minWidth: 24, textAlign: 'right',
                  fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)',
                }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1, fontFamily: 'var(--font-display)', fontSize: 14 }}>
                  {item.kecamatan}
                </div>
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 13, color: 'var(--brick)' }}>
                  {item.count}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  )
}

export default function MapPage() {
  return <AdminGuard><HeatmapPage /></AdminGuard>
}
