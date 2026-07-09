'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useEvents, usePastEvents } from '../../lib/queries/events'
import { Masthead } from '../../components/ui/Masthead'
import { TabBar }   from '../../components/ui/TabBar'
import { EventRowSkeleton } from '../../components/ui/skeletons'

function formatShort(iso: string) {
  const d = new Date(iso)
  return {
    month: d.toLocaleDateString('id-ID', { month: 'short' }).toUpperCase(),
    day:   d.getDate(),
    full:  d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'long' }),
  }
}

const AVATAR_COLORS = ['var(--pink)', 'var(--lime)', 'var(--lavender)']

function UpcomingTab() {
  const { data: events = [], isLoading } = useEvents()
  const [featured, ...rest] = events

  return (
    <div style={{ padding: '14px 18px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
      {isLoading && [0, 1].map(i => <EventRowSkeleton key={i} />)}

      {/* Featured event card */}
      {featured && (
        <Link href={`/events/${featured.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <div style={{ position: 'relative', borderRadius: 22, overflow: 'hidden', background: 'var(--paper-2)', padding: '22px 20px 20px' }}>
            {/* Decorative circles */}
            <span style={{ position: 'absolute', top: 14, right: 16, width: 46, height: 46, borderRadius: '50%', background: 'var(--lime)', transform: 'rotate(8deg)', display: 'block' }} />
            <span style={{ position: 'absolute', bottom: -16, left: -14, width: 64, height: 64, borderRadius: '50%', background: 'var(--lavender)', display: 'block' }} />

            <span style={{ position: 'relative', display: 'inline-block', background: 'var(--ink)', color: 'var(--lime)', fontFamily: 'var(--font-meta)', fontWeight: 700, fontSize: 10, letterSpacing: '0.05em', padding: '3px 11px', borderRadius: 6 }}>
              {featured.location ? 'Tatap Muka' : 'Online'}
            </span>
            <h2 style={{ position: 'relative', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, lineHeight: 1.0, color: 'var(--ink)', margin: '12px 0 4px' }}>
              {featured.title}
            </h2>
            <div style={{ position: 'relative', fontFamily: 'var(--font-meta)', fontSize: 11.5, color: 'var(--ink-mute)', marginBottom: 14 }}>
              {formatShort(featured.startTime).full}{featured.location ? ` — ${featured.location}` : ''}
            </div>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8 }}>
              {/* Stacked mini-avatars */}
              <div style={{ display: 'flex' }}>
                {[0, 1, 2].map(i => (
                  <span key={i} style={{ width: 24, height: 24, borderRadius: '50%', background: AVATAR_COLORS[i], border: '2px solid var(--paper-2)', marginLeft: i === 0 ? 0 : -8, display: 'block' }} />
                ))}
              </div>
              <span style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)' }}>
                {featured._count.rsvps} tertarik
              </span>
              <span style={{
                marginLeft:  'auto',
                background:  'var(--pink)',
                color:       '#fff',
                fontFamily:  'var(--font-meta)',
                fontSize:     11,
                fontWeight:   700,
                padding:     '7px 14px',
                borderRadius: 999,
              }}>
                {featured.myRsvp ? '✓ Tertarik' : 'Tertarik'}
              </span>
            </div>
          </div>
        </Link>
      )}

      {/* Remaining events */}
      {rest.map(event => (
        <Link key={event.id} href={`/events/${event.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <div style={{ display: 'flex', gap: 14, padding: '4px 6px', alignItems: 'center' }}>
            {/* Date badge with left border */}
            <div style={{
              width:        52,
              textAlign:   'center',
              flexShrink:   0,
              borderLeft:  '3px solid var(--ink)',
              paddingLeft:  8,
              paddingRight: 4,
              paddingTop:   4,
              paddingBottom: 4,
            }}>
              <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-mute)' }}>
                {formatShort(event.startTime).month}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: 'var(--ink)', lineHeight: 1.05 }}>
                {formatShort(event.startTime).day}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14.5, color: 'var(--ink)', lineHeight: 1.15 }}>
                {event.title}
              </div>
              <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10.5, color: 'var(--ink-mute)', marginTop: 3 }}>
                {event.location || 'Online'} · {event._count.rsvps} tertarik
              </div>
              <span style={{ display: 'inline-block', marginTop: 4, background: 'var(--paper-2)', border: '1px solid var(--border)', fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-mute)', padding: '2px 8px', borderRadius: 4 }}>
                {event.location ? 'Tatap Muka' : 'Online'}
              </span>
            </div>
          </div>
        </Link>
      ))}

      {!isLoading && events.length === 0 && (
        <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', color: 'var(--ink-mute)', textAlign: 'center', marginTop: 40, margin: 0 }}>
          Belum ada acara mendatang.
        </p>
      )}
    </div>
  )
}

function PastTab() {
  const { data: events = [], isLoading } = usePastEvents()
  return (
    <div style={{ padding: '14px 18px 0', display: 'flex', flexDirection: 'column', gap: 0 }}>
      <p style={{ fontFamily: 'var(--font-meta)', fontSize: 10.5, color: 'var(--ink-mute)', padding: '0 6px 10px', margin: 0 }}>
        Acara yang sudah selesai — buka untuk melihat detail dan rekapnya.
      </p>

      {isLoading && [0, 1].map(i => <EventRowSkeleton key={i} />)}

      {events.map(event => (
        <Link key={event.id} href={`/events/${event.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <div style={{ display: 'flex', gap: 14, padding: '10px 6px', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
            {/* Muted date badge */}
            <div style={{
              width:        52,
              textAlign:   'center',
              flexShrink:   0,
              borderLeft:  '3px solid var(--border)',
              paddingLeft:  8,
              paddingTop:   4,
              paddingBottom: 4,
            }}>
              <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-faint)' }}>
                {formatShort(event.startTime).month}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: 'var(--ink-faint)', lineHeight: 1.05 }}>
                {formatShort(event.startTime).day}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14.5, color: 'var(--ink)', lineHeight: 1.15 }}>
                {event.title}
              </div>
              <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10.5, color: 'var(--ink-mute)', marginTop: 3 }}>
                {event.location || 'Online'} · {event._count.rsvps} hadir
              </div>
            </div>
            <span style={{ fontFamily: 'var(--font-meta)', fontSize: 10.5, fontWeight: 700, color: 'var(--pink)', whiteSpace: 'nowrap' }}>
              Rekap →
            </span>
          </div>
        </Link>
      ))}

      {!isLoading && events.length === 0 && (
        <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', color: 'var(--ink-mute)', textAlign: 'center', marginTop: 40, margin: 0 }}>
          Belum ada riwayat acara.
        </p>
      )}
    </div>
  )
}

export default function EventsPage() {
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88 }}>
      <Masthead />

      {/* Header + tab switcher */}
      <div style={{ padding: '10px 24px 0' }}>
        <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 24, color: 'var(--ink)', display: 'block', marginBottom: 12 }}>
          Acara
        </span>

        {/* Pill tab switcher */}
        <div style={{ display: 'flex', gap: 4, background: 'var(--paper-2)', borderRadius: 999, padding: 4 }}>
          {([{ key: 'upcoming', label: 'Mendatang' }, { key: 'past', label: 'Lampau' }] as const).map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                flex:       1,
                padding:   '8px 0',
                textAlign: 'center',
                background: tab === t.key ? 'var(--paper)' : 'transparent',
                boxShadow:  tab === t.key ? '0 1px 4px rgba(20,20,20,.1)' : 'none',
                border:    'none',
                borderRadius: 999,
                cursor:    'pointer',
                fontFamily:'var(--font-meta)',
                fontSize:   12,
                fontWeight: 700,
                color:      tab === t.key ? 'var(--ink)' : 'var(--ink-faint)',
                transition: 'all .15s',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'upcoming' ? <UpcomingTab /> : <PastTab />}
      <TabBar />
    </div>
  )
}
