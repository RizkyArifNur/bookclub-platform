'use client'
import { useState, use } from 'react'
import { useRouter } from 'next/navigation'
import { useEvent, useRsvp, useCancelRsvp } from '../../../lib/queries/events'
import { useAuth }  from '../../../lib/auth'
import { Rule }     from '../../../components/ui/Rule'
import { TabBar }   from '../../../components/ui/TabBar'

const KECAMATAN = [
  'Jepara', 'Tahunan', 'Mlonggo', 'Bangsri', 'Kembang',
  'Keling', 'Donorojo', 'Pakis Aji', 'Batealit', 'Pecangaan',
  'Kalinyamatan', 'Welahan', 'Mayong', 'Nalumsari', 'Kedung', 'Karimunjawa',
]

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }       = use(params)
  const router       = useRouter()
  const { user }     = useAuth()
  const { data: event } = useEvent(id)
  const rsvp         = useRsvp()
  const cancelRsvp   = useCancelRsvp()

  const [bookToBring, setBookToBring]             = useState('')
  const [departureKecamatan, setDepartureKecamatan] = useState('')
  const [showRsvpForm, setShowRsvpForm]           = useState(false)

  if (!event) return <div style={{ minHeight: '100svh', background: 'var(--paper)' }} />

  async function handleRsvp() {
    await rsvp.mutateAsync({ id, bookToBring: bookToBring || undefined, departureKecamatan: departureKecamatan || undefined })
    setShowRsvpForm(false)
  }

  const isFull    = !!(event.maxRsvp && event._count.rsvps >= event.maxRsvp)
  const hasRsvped = !!event.myRsvp

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88 }}>
      <div style={{ display: 'flex', alignItems: 'center', padding: '12px 18px 8px' }}>
        <button onClick={() => router.back()} className="smallcaps" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink)' }}>
          ← Kembali
        </button>
      </div>
      <Rule thin style={{ margin: '0 18px' }} />

      {event.posterUrl && (
        <img src={event.posterUrl} alt={event.title} style={{ width: '100%', maxHeight: 220, objectFit: 'cover' }} />
      )}

      <div style={{ padding: '18px 22px 0' }}>
        <div className="smallcaps" style={{ color: 'var(--brick)', marginBottom: 6 }}>
          {new Date(event.startTime).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </div>
        <h1 className="masthead" style={{ fontSize: 26, lineHeight: 1.05, marginBottom: 8 }}>{event.title}</h1>
        <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginBottom: 16 }}>
          📍 {event.location} &nbsp;·&nbsp; {event._count.rsvps} peserta{event.maxRsvp ? ` / ${event.maxRsvp} kursi` : ''}
        </div>
        <Rule thin style={{ marginBottom: 16 }} />
        <p style={{ fontFamily: 'var(--font-body)', fontSize: 15, lineHeight: 1.6, color: 'var(--ink-soft)' }}>
          {event.description}
        </p>

        {/* Already RSVPed */}
        {user && hasRsvped && (
          <div style={{ marginTop: 24 }}>
            <div style={{ padding: '14px 16px', background: 'var(--paper-2)', border: '0.5px solid var(--border)', marginBottom: 10 }}>
              <div className="smallcaps" style={{ fontSize: 9, color: 'var(--brick)', marginBottom: 6 }}>✓ Kamu sudah terdaftar</div>
              {event.myRsvp?.bookToBring && (
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
                  Buku: {event.myRsvp.bookToBring}
                </div>
              )}
              {event.myRsvp?.departureKecamatan && (
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
                  Berangkat dari: {event.myRsvp.departureKecamatan}
                </div>
              )}
            </div>
            <button
              onClick={() => cancelRsvp.mutate(id)}
              disabled={cancelRsvp.isPending}
              style={{ width: '100%', padding: '12px', background: 'transparent', border: '0.5px solid var(--ink-mute)', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink-mute)' }}
            >
              {cancelRsvp.isPending ? 'Membatalkan...' : 'Batalkan Kehadiran'}
            </button>
          </div>
        )}

        {/* Not yet RSVPed */}
        {user && !hasRsvped && !showRsvpForm && (
          <button
            onClick={() => setShowRsvpForm(true)}
            disabled={isFull}
            style={{ marginTop: 24, width: '100%', padding: '14px', background: isFull ? 'var(--paper-2)' : 'var(--brick)', color: isFull ? 'var(--ink-mute)' : 'var(--paper-3)', border: isFull ? '0.5px solid var(--ink-mute)' : 'none', fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: isFull ? 'default' : 'pointer' }}
          >
            {isFull ? 'Acara Penuh' : 'Daftar Hadir'}
          </button>
        )}

        {!hasRsvped && showRsvpForm && (
          <div style={{ marginTop: 20, padding: '18px', background: 'var(--paper-2)', border: '0.5px solid var(--border)' }}>
            <div className="smallcaps" style={{ marginBottom: 14 }}>Detail Kehadiran</div>
            <div style={{ marginBottom: 14 }}>
              <div className="smallcaps" style={{ fontSize: 9, marginBottom: 6 }}>Buku yang akan dibawa</div>
              <input
                value={bookToBring}
                onChange={e => setBookToBring(e.target.value)}
                placeholder="Judul buku (opsional)..."
                style={{ width: '100%', background: 'var(--paper)', border: '0.5px solid var(--ink-mute)', padding: '8px 10px', fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--ink)', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ marginBottom: 18 }}>
              <div className="smallcaps" style={{ fontSize: 9, marginBottom: 6 }}>Kecamatan keberangkatan</div>
              <select
                value={departureKecamatan}
                onChange={e => setDepartureKecamatan(e.target.value)}
                style={{ width: '100%', background: 'var(--paper)', border: '0.5px solid var(--ink-mute)', padding: '8px 10px', fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--ink)' }}
              >
                <option value="">Pilih kecamatan...</option>
                {KECAMATAN.map(k => <option key={k}>{k}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setShowRsvpForm(false)} style={{ flex: 1, padding: '10px', background: 'transparent', border: '0.5px solid var(--ink-mute)', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink-mute)' }}>
                Batal
              </button>
              <button onClick={handleRsvp} disabled={rsvp.isPending} style={{ flex: 2, padding: '10px', background: 'var(--brick)', color: 'var(--paper-3)', border: 'none', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer' }}>
                {rsvp.isPending ? 'Mendaftarkan...' : 'Konfirmasi Hadir'}
              </button>
            </div>
          </div>
        )}
      </div>
      <TabBar />
    </div>
  )
}
