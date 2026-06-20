'use client'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { useAdminEvents, useDeleteEvent } from '@/lib/queries/events'
import { useIsMobile } from '@/lib/useIsMobile'
import Link from 'next/link'

function EventsList() {
  const { data: events, isLoading } = useAdminEvents()
  const deleteEvent = useDeleteEvent()
  const isMobile = useIsMobile()

  function handleDelete(id: string, title: string) {
    if (!window.confirm(`Hapus acara "${title}"?`)) return
    deleteEvent.mutate(id)
  }

  return (
    <AdminShell
      breadcrumb="Pengelolaan · Acara"
      action={
        <Link href="/events/new">
          <div style={{
            padding: isMobile ? '6px 10px' : '7px 14px',
            background: 'var(--ink)', color: 'var(--paper-3)',
            fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.06em',
            textTransform: 'uppercase', cursor: 'pointer',
          }}>
            + Acara
          </div>
        </Link>
      }
    >
      <div style={{ marginBottom: 18 }}>
        <div className="smallcaps" style={{ marginBottom: 4 }}>{events?.length ?? 0} acara</div>
        <h1 className="masthead" style={{ margin: 0, fontSize: isMobile ? 26 : 32 }}>Daftar Acara</h1>
      </div>

      <div style={{ background: 'var(--paper-2)', border: '0.5px solid var(--ink)' }}>
        {!isMobile && (
          <div style={{
            display: 'grid', gridTemplateColumns: '2.5fr 1.5fr 1fr 1fr 1fr 0.8fr',
            padding: '10px 16px', gap: 10, borderBottom: '0.5px solid var(--ink)',
            background: 'var(--paper)',
          }}>
            {['Judul', 'Lokasi', 'Tanggal', 'Peminat', 'Status', ''].map((h, i) => (
              <div key={i} className="smallcaps" style={{ fontSize: 9 }}>{h}</div>
            ))}
          </div>
        )}

        {isLoading && (
          <div style={{ padding: 32, textAlign: 'center', fontStyle: 'italic', color: 'var(--ink-mute)' }}>Memuat…</div>
        )}

        {(events ?? []).map((e, i, arr) => isMobile ? (
          // Mobile card
          <Link key={e.id} href={`/events/${e.id}/edit`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
            <div style={{
              padding: '14px 16px',
              borderBottom: i < arr.length - 1 ? '0.5px solid var(--border)' : 'none',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, lineHeight: 1.3 }}>{e.title}</div>
                  <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginTop: 4 }}>
                    {new Date(e.startTime).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    {' · '}{e._count.rsvps} peminat
                  </div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--ink-soft)', marginTop: 2 }}>
                    {e.location ?? <span style={{ fontStyle: 'italic', color: 'var(--ink-faint)' }}>Lokasi belum ditentukan</span>}
                  </div>
                </div>
                <span style={{
                  flexShrink: 0, padding: '2px 8px',
                  fontFamily: 'var(--font-meta)', fontSize: 9,
                  border: `0.5px solid ${e.status === 'CANCELLED' ? 'var(--brick)' : 'var(--ink-mute)'}`,
                  color: e.status === 'CANCELLED' ? 'var(--brick)' : 'var(--ink-mute)',
                  textTransform: 'uppercase',
                }}>
                  {e.status}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
                <span style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)' }}>
                  Lihat detail →
                </span>
                <button onClick={ev => { ev.preventDefault(); handleDelete(e.id, e.title) }} style={{
                  fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--brick)',
                  background: 'transparent', border: 'none', cursor: 'pointer', padding: 0,
                }}>
                  Hapus
                </button>
              </div>
            </div>
          </Link>
        ) : (
          // Desktop row
          <Link key={e.id} href={`/events/${e.id}/edit`} style={{ textDecoration: 'none', color: 'inherit', display: 'contents' }}>
          <div style={{
            display: 'grid', gridTemplateColumns: '2.5fr 1.5fr 1fr 1fr 1fr 0.8fr',
            padding: '12px 16px', gap: 10, alignItems: 'center',
            borderBottom: i < arr.length - 1 ? '0.5px solid var(--border)' : 'none',
            cursor: 'pointer',
          }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 14 }}>{e.title}</div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-soft)' }}>{e.location ?? <span style={{ color: 'var(--ink-faint)', fontStyle: 'italic' }}>Belum ditentukan</span>}</div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)' }}>
              {new Date(e.startTime).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-soft)' }}>
              {e._count.rsvps}
            </div>
            <span style={{
              display: 'inline-block', padding: '2px 8px',
              fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.04em',
              border: `0.5px solid ${e.status === 'CANCELLED' ? 'var(--brick)' : 'var(--ink-mute)'}`,
              color: e.status === 'CANCELLED' ? 'var(--brick)' : 'var(--ink-mute)',
              textTransform: 'uppercase',
            }}>
              {e.status}
            </span>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={ev => { ev.preventDefault(); handleDelete(e.id, e.title) }} style={{
                fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--brick)',
                background: 'transparent', border: 'none', cursor: 'pointer', padding: 0,
              }}>Hapus</button>
            </div>
          </div>
          </Link>
        ))}
      </div>
    </AdminShell>
  )
}

export default function EventsPage() {
  return <AdminGuard><EventsList /></AdminGuard>
}
