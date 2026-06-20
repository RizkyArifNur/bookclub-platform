'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useEvents, usePastEvents } from '../../lib/queries/events'
import type { Event } from '../../lib/queries/events'
import { Masthead } from '../../components/ui/Masthead'
import { Rule }     from '../../components/ui/Rule'
import { TabBar }   from '../../components/ui/TabBar'
import { EventRowSkeleton } from '../../components/ui/skeletons'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

function EventCard({ event, showRsvpStatus }: { event: Event; showRsvpStatus?: boolean }) {
  return (
    <Link href={`/events/${event.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
      <div style={{ padding: '14px 0', borderBottom: '0.5px solid var(--border)' }}>
        {event.posterUrl && (
          <div style={{ width: '100%', height: 140, background: 'var(--paper-2)', marginBottom: 10, overflow: 'hidden' }}>
            <img src={event.posterUrl} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="smallcaps" style={{ color: 'var(--brick)', marginBottom: 4 }}>{formatDate(event.startTime)}</div>
            <div className="masthead" style={{ fontSize: 18, lineHeight: 1.1, marginBottom: 6 }}>{event.title}</div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
              {event.location ? <>{event.location} &nbsp;·&nbsp; </> : null}{event._count.rsvps} peminat
            </div>
          </div>
          {showRsvpStatus && (
            <div style={{ flexShrink: 0, marginTop: 2 }}>
              {event.status === 'CANCELLED' ? (
                <span style={{
                  padding: '2px 8px', fontFamily: 'var(--font-meta)', fontSize: 9,
                  border: '0.5px solid var(--brick)', color: 'var(--brick)',
                  textTransform: 'uppercase', letterSpacing: '0.04em',
                }}>Dibatalkan</span>
              ) : event.myRsvp ? (
                <span style={{
                  padding: '2px 8px', fontFamily: 'var(--font-meta)', fontSize: 9,
                  background: 'var(--brick)', color: 'var(--paper-3)',
                  textTransform: 'uppercase', letterSpacing: '0.04em',
                }}>✓ Tertarik</span>
              ) : (
                <span style={{
                  padding: '2px 8px', fontFamily: 'var(--font-meta)', fontSize: 9,
                  border: '0.5px solid var(--ink-mute)', color: 'var(--ink-faint)',
                  textTransform: 'uppercase', letterSpacing: '0.04em',
                }}>Tidak Ikut</span>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}

function UpcomingTab() {
  const { data: events = [], isLoading } = useEvents()
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
        <span className="smallcaps">Acara Mendatang</span>
        <span className="smallcaps" style={{ color: 'var(--brick)' }}>{events.length} acara</span>
      </div>
      <Rule thin style={{ marginBottom: 16 }} />
      {isLoading && [0, 1].map(i => <EventRowSkeleton key={i} />)}
      {events.map(event => <EventCard key={event.id} event={event} />)}
      {!isLoading && events.length === 0 && (
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)', textAlign: 'center', marginTop: 40 }}>
          Belum ada acara mendatang.
        </p>
      )}
    </>
  )
}

function PastTab() {
  const { data: events = [], isLoading } = usePastEvents()
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
        <span className="smallcaps">Acara Lalu</span>
        <span className="smallcaps" style={{ color: 'var(--brick)' }}>{events.length} acara</span>
      </div>
      <Rule thin style={{ marginBottom: 16 }} />
      {isLoading && [0, 1].map(i => <EventRowSkeleton key={i} />)}
      {events.map(event => <EventCard key={event.id} event={event} showRsvpStatus />)}
      {!isLoading && events.length === 0 && (
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)', textAlign: 'center', marginTop: 40 }}>
          Belum ada riwayat acara.
        </p>
      )}
    </>
  )
}

export default function EventsPage() {
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88 }}>
      <Masthead edition="Agenda" />

      {/* Tab switcher */}
      <div style={{ display: 'flex', borderBottom: '0.5px solid var(--ink)', margin: '0 22px' }}>
        {([
          { key: 'upcoming', label: 'Mendatang' },
          { key: 'past',     label: 'Lalu' },
        ] as const).map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              flex: 1, padding: '10px 0',
              background: 'transparent', border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: tab === t.key ? 'var(--ink)' : 'var(--ink-mute)',
              borderBottom: tab === t.key ? '2px solid var(--brick)' : '2px solid transparent',
              marginBottom: -1,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ padding: '18px 22px 0' }}>
        {tab === 'upcoming' ? <UpcomingTab /> : <PastTab />}
      </div>
      <TabBar />
    </div>
  )
}
