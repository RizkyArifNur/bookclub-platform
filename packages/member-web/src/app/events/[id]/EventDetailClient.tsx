'use client'
import { useState, use } from 'react'
import { useRouter } from 'next/navigation'
import { useEvent, useRsvp, useCancelRsvp } from '../../../lib/queries/events'
import { useAuth }  from '../../../lib/auth'
import { TabBar }   from '../../../components/ui/TabBar'
import { EventDetailSkeleton } from '../../../components/ui/skeletons'

const KECAMATAN = [
  'Jepara', 'Tahunan', 'Mlonggo', 'Bangsri', 'Kembang',
  'Keling', 'Donorojo', 'Pakis Aji', 'Batealit', 'Pecangaan',
  'Kalinyamatan', 'Welahan', 'Mayong', 'Nalumsari', 'Kedung', 'Karimunjawa',
]

// Greyed circle colors for past events
const ACTIVE_CIRCLES  = ['var(--pink)', 'var(--lime)', 'var(--lavender)', 'var(--ink)']
const PAST_CIRCLES    = ['var(--border)', 'var(--border)', 'var(--paper-3)', 'var(--paper-3)']
const CIRCLE_SIZES    = [52, 46, 48, 40]
const CIRCLE_POS: React.CSSProperties[] = [
  { top: 16, left: 16 },
  { top: 26, right: 18 },
  { bottom: 22, left: 24 },
  { bottom: 38, right: 30 },
]

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }     = use(params)
  const router     = useRouter()
  const { user }   = useAuth()
  const { data: event, isLoading } = useEvent(id)
  const rsvp       = useRsvp()
  const cancelRsvp = useCancelRsvp()

  const [bookToBring, setBookToBring]               = useState('')
  const [departureKecamatan, setDepartureKecamatan] = useState('')
  const [showRsvpForm, setShowRsvpForm]             = useState(false)

  if (!event) {
    return (
      <div style={{ minHeight: '100svh', background: 'var(--paper)' }}>
        {isLoading && <EventDetailSkeleton />}
      </div>
    )
  }

  async function handleRsvp() {
    const book = bookToBring === '__tidak__' ? undefined : bookToBring || undefined
    await rsvp.mutateAsync({ id, bookToBring: book, departureKecamatan: departureKecamatan || undefined })
    setShowRsvpForm(false)
  }

  const isPast    = event.status === 'PAST' || event.status === 'CANCELLED' || new Date(event.startTime) < new Date()
  const isFull    = !!(event.maxRsvp && event._count.rsvps >= event.maxRsvp)
  const hasRsvped = !!event.myRsvp

  const dateStr = new Date(event.startTime).toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })

  const circleColors = isPast ? PAST_CIRCLES : ACTIVE_CIRCLES

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 22px 10px', borderBottom: '1px solid var(--border)' }}>
        <button
          onClick={() => router.back()}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink)', display: 'flex', alignItems: 'center', padding: 0 }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
            <path d="M15 5l-7 7 7 7"/>
          </svg>
        </button>
        <span style={{ fontFamily: 'var(--font-brand)', fontSize: 12, color: 'var(--ink)' }}>BOOK CLUB JEPARA</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/>
          <path d="M8 11l8-4M8 13l8 4"/>
        </svg>
      </div>

      {/* Hero card */}
      {event.posterUrl ? (
        <img src={event.posterUrl} alt={event.title} style={{ width: '100%', maxHeight: 240, objectFit: 'cover' }} />
      ) : (
        <div style={{ position: 'relative', height: 290, margin: '14px 14px 0', borderRadius: 24, overflow: 'hidden', background: 'var(--paper-2)' }}>
          {/* Decorative circles */}
          {CIRCLE_POS.map((pos, i) => (
            <span key={i} style={{
              position:    'absolute',
              ...pos,
              width:        CIRCLE_SIZES[i],
              height:       CIRCLE_SIZES[i],
              borderRadius:'50%',
              background:   circleColors[i],
              display:     'block',
            }} />
          ))}
          {/* Title on hero */}
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px 60px', textAlign: 'center' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, lineHeight: 1.0, color: 'var(--ink)', margin: 0 }}>
              {event.title}
            </h2>
          </div>
        </div>
      )}

      {/* Event info */}
      <div style={{ padding: '18px 22px 0' }}>
        {/* Category badge */}
        <span style={{
          display:      'inline-block',
          background:   'var(--paper-2)',
          border:       '1px solid var(--border)',
          fontFamily:   'var(--font-meta)',
          fontWeight:    700,
          fontSize:      10,
          letterSpacing:'0.05em',
          padding:      '3px 11px',
          borderRadius:  6,
          color:        'var(--ink-mute)',
          marginBottom:  12,
        }}>
          {event.location ? 'Diskusi Tatap Muka' : 'Diskusi Online'}
        </span>

        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, lineHeight: 1.05, color: 'var(--ink)', margin: '0 0 8px' }}>
          {event.title}
        </h1>

        <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11.5, color: 'var(--pink)', marginBottom: 6 }}>
          {dateStr}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)', marginBottom: 16 }}>
          {event.location && <span>📍 {event.location}</span>}
          {event.location && <span>·</span>}
          <span>{event._count.rsvps} peminat</span>
          {event.status === 'CANCELLED' && (
            <span style={{ background: 'var(--border)', color: 'var(--ink-mute)', padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 700 }}>Dibatalkan</span>
          )}
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginBottom: 20 }}>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 15, lineHeight: 1.6, color: 'var(--ink-soft)', margin: 0 }}>
            {event.description}
          </p>
        </div>

        {/* Past event recap note */}
        {isPast && (
          <div style={{ padding: '14px 16px', background: 'var(--paper-2)', border: '1px solid var(--border)', borderRadius: 14, marginBottom: 16 }}>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)', fontStyle: 'italic' }}>
              Acara ini telah selesai. {event._count.rsvps > 0 ? `${event._count.rsvps} orang hadir.` : ''}
            </div>
          </div>
        )}

        {/* Already RSVPed */}
        {user && hasRsvped && (
          <div style={{ marginTop: 8 }}>
            <div style={{ padding: '14px 16px', background: 'var(--paper-2)', border: '1px solid var(--border)', borderRadius: 14, marginBottom: isPast ? 0 : 10 }}>
              <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, fontWeight: 700, color: 'var(--pink)', marginBottom: 6, letterSpacing: '0.04em' }}>
                ✓ MINAT KAMU SUDAH TERCATAT
              </div>
              {event.myRsvp?.bookToBring && (
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)' }}>Buku: {event.myRsvp.bookToBring}</div>
              )}
              {event.myRsvp?.departureKecamatan && (
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)' }}>Dari: {event.myRsvp.departureKecamatan}</div>
              )}
            </div>
            {!isPast && (
              <button
                onClick={() => cancelRsvp.mutate(id)}
                disabled={cancelRsvp.isPending}
                style={{ width: '100%', padding: '12px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 999, fontFamily: 'var(--font-meta)', fontSize: 11, cursor: 'pointer', color: 'var(--ink-mute)' }}
              >
                {cancelRsvp.isPending ? 'Membatalkan...' : 'Batalkan Minat'}
              </button>
            )}
          </div>
        )}

        {/* RSVP CTA — main button */}
        {user && !hasRsvped && !showRsvpForm && !isPast && (
          <div style={{ marginTop: 8 }}>
            <div style={{ marginBottom: 12, padding: '10px 14px', background: 'var(--paper-2)', border: '1px solid var(--border)', borderRadius: 14, fontFamily: 'var(--font-display)', fontSize: 12, color: 'var(--ink-mute)', fontStyle: 'italic', lineHeight: 1.5 }}>
              Ini bukan reservasi — kami mengumpulkan minat untuk menentukan lokasi dan topik acara berikutnya.
            </div>
            <button
              onClick={() => setShowRsvpForm(true)}
              disabled={isFull}
              style={{
                width:       '100%',
                padding:     '15px',
                borderRadius: 999,
                border:      'none',
                background:   isFull ? 'var(--paper-2)' : 'var(--pink)',
                color:        isFull ? 'var(--ink-mute)' : '#fff',
                fontFamily:  'var(--font-meta)',
                fontSize:     13,
                fontWeight:   700,
                cursor:       isFull ? 'default' : 'pointer',
              }}
            >
              {isFull ? 'Sudah Cukup Peminat' : 'Saya Tertarik Ikut'}
            </button>
          </div>
        )}

        {/* RSVP form */}
        {!hasRsvped && showRsvpForm && !isPast && (
          <div style={{ marginTop: 14, padding: '18px', background: '#fff', border: '1px solid var(--border)', borderRadius: 18, boxShadow: '0 -12px 30px rgba(20,20,20,.08)' }}>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-mute)', marginBottom: 14 }}>
              Detail Minatmu
            </div>

            <div style={{ marginBottom: 14 }}>
              <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-faint)', marginBottom: 8 }}>
                Buku yang akan dibawa
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={bookToBring === '__tidak__'} onChange={e => setBookToBring(e.target.checked ? '__tidak__' : '')} />
                <span style={{ fontFamily: 'var(--font-meta)', fontSize: 13, color: 'var(--ink-soft)' }}>Tidak membawa buku</span>
              </label>
              {bookToBring !== '__tidak__' && (
                <input
                  value={bookToBring}
                  onChange={e => setBookToBring(e.target.value)}
                  placeholder="Judul buku…"
                  style={{ width: '100%', background: 'var(--paper)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 12px', fontFamily: 'var(--font-meta)', fontSize: 13, color: 'var(--ink)', boxSizing: 'border-box', outline: 'none' }}
                />
              )}
            </div>

            <div style={{ marginBottom: 18 }}>
              <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-faint)', marginBottom: 6 }}>
                Kecamatan keberangkatan
              </div>
              <select
                value={departureKecamatan}
                onChange={e => setDepartureKecamatan(e.target.value)}
                style={{ width: '100%', background: 'var(--paper)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 12px', fontFamily: 'var(--font-meta)', fontSize: 13, color: 'var(--ink)' }}
              >
                <option value="">Pilih kecamatan…</option>
                {KECAMATAN.map(k => <option key={k}>{k}</option>)}
              </select>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setShowRsvpForm(false)} style={{ flex: 1, padding: '10px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 999, fontFamily: 'var(--font-meta)', fontSize: 11, cursor: 'pointer', color: 'var(--ink-mute)' }}>
                Batal
              </button>
              <button onClick={handleRsvp} disabled={rsvp.isPending} style={{ flex: 2, padding: '10px', background: 'var(--pink)', color: '#fff', border: 'none', borderRadius: 999, fontFamily: 'var(--font-meta)', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
                {rsvp.isPending ? 'Mengirim…' : 'Kirim Minat'}
              </button>
            </div>
          </div>
        )}

        {/* Guest CTA */}
        {!user && !isPast && (
          <button
            onClick={() => router.push('/login')}
            style={{ width: '100%', padding: '15px', borderRadius: 999, border: 'none', background: 'var(--pink)', color: '#fff', fontFamily: 'var(--font-meta)', fontSize: 13, fontWeight: 700, cursor: 'pointer', marginTop: 8 }}
          >
            Masuk untuk Menyatakan Minat
          </button>
        )}
      </div>

      <TabBar />
    </div>
  )
}
