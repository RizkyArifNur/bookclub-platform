'use client'
import Link from 'next/link'
import { useEvents } from '../../lib/queries/events'
import { Masthead } from '../../components/ui/Masthead'
import { Rule }     from '../../components/ui/Rule'
import { TabBar }   from '../../components/ui/TabBar'

export const dynamic = 'force-static'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

export default function EventsPage() {
  const { data: events = [], isLoading } = useEvents()

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88 }}>
      <Masthead edition="Agenda" />
      <div style={{ padding: '18px 22px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
          <span className="smallcaps">Acara Mendatang</span>
          <span className="smallcaps" style={{ color: 'var(--brick)' }}>{events.length} acara</span>
        </div>
        <Rule thin style={{ marginBottom: 16 }} />
        {isLoading && <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)' }}>Memuat acara...</p>}
        {events.map(event => (
          <Link key={event.id} href={`/events/${event.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
            <div style={{ padding: '14px 0', borderBottom: '0.5px solid var(--border)' }}>
              {event.posterUrl && (
                <div style={{ width: '100%', height: 140, background: 'var(--paper-2)', marginBottom: 10, overflow: 'hidden' }}>
                  <img src={event.posterUrl} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
              <div className="smallcaps" style={{ color: 'var(--brick)', marginBottom: 4 }}>{formatDate(event.startTime)}</div>
              <div className="masthead" style={{ fontSize: 18, lineHeight: 1.1, marginBottom: 6 }}>{event.title}</div>
              <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
                {event.location} &nbsp;·&nbsp; {event._count.rsvps} peserta
                {event.maxRsvp && <span> / {event.maxRsvp} kursi</span>}
              </div>
            </div>
          </Link>
        ))}
        {!isLoading && events.length === 0 && (
          <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)', textAlign: 'center', marginTop: 40 }}>
            Belum ada acara mendatang.
          </p>
        )}
      </div>
      <TabBar />
    </div>
  )
}
