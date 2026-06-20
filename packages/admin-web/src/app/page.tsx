'use client'
import { useQuery } from '@tanstack/react-query'
import { useAdminAuth } from '@/lib/auth'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { KpiCard } from '@/components/ui/KpiCard'
import { Avatar } from '@/components/ui/Avatar'
import { apiClient } from '@/lib/api'
import { useIsMobile } from '@/lib/useIsMobile'
import Link from 'next/link'

interface DashboardStats {
  totalUsers: number
  newUsersThisWeek: number
  publishedStories: number
  newStoriesThisWeek: number
  activeEvents: number
  pendingReports: number
}

interface RecentActivity {
  id: string
  actorName: string
  action: string
  target: string
  createdAt: string
  isReport: boolean
}

interface UpcomingEvent {
  id: string
  title: string
  location: string
  startTime: string
  rsvpCount: number
  maxRsvp: number | null
}

function Dashboard() {
  const { user } = useAdminAuth()
  const isMobile = useIsMobile()

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ['admin', 'dashboard', 'stats'],
    queryFn: () => apiClient('/admin/dashboard/stats'),
  })

  const { data: activity } = useQuery<RecentActivity[]>({
    queryKey: ['admin', 'dashboard', 'activity'],
    queryFn: () => apiClient('/admin/dashboard/activity'),
  })

  const { data: upcomingEvent } = useQuery<UpcomingEvent | null>({
    queryKey: ['admin', 'dashboard', 'upcoming-event'],
    queryFn: () => apiClient('/admin/dashboard/upcoming-event'),
  })

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 11) return 'pagi'
    if (h < 15) return 'siang'
    if (h < 18) return 'sore'
    return 'malam'
  })()

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  return (
    <AdminShell
      breadcrumb="Dasbor · Ikhtisar"
      action={
        <Link href="/events/new">
          <div style={{
            padding: '7px 14px', background: 'var(--ink)', color: 'var(--paper-3)',
            fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.06em',
            textTransform: 'uppercase', cursor: 'pointer',
          }}>
            + Acara Baru
          </div>
        </Link>
      }
    >
      <div style={{ marginBottom: 24 }}>
        <div className="smallcaps" style={{ marginBottom: 4 }}>{today}</div>
        <h1 className="masthead" style={{ margin: 0, fontSize: isMobile ? 26 : 36, lineHeight: 1.05 }}>
          Selamat {greeting}, {user?.name?.split(' ')[0]}.
        </h1>
        <p style={{
          margin: '6px 0 0', fontFamily: 'var(--font-body)', fontSize: 14.5,
          color: 'var(--ink-soft)', fontStyle: 'italic',
        }}>
          {stats?.pendingReports
            ? `${stats.pendingReports} laporan menunggu perhatian.`
            : 'Semua berjalan lancar hari ini.'}
        </p>
      </div>

      {/* KPI grid */}
      <div style={{
        display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: 14, marginBottom: 28,
      }}>
        <KpiCard
          label="Anggota"
          value={stats?.totalUsers ?? '—'}
          delta={`+ ${stats?.newUsersThisWeek ?? 0} minggu ini`}
          glyph="◉"
        />
        <KpiCard
          label="Cerita terbit"
          value={stats?.publishedStories ?? '—'}
          delta={`+ ${stats?.newStoriesThisWeek ?? 0} minggu ini`}
          glyph="✎"
        />
        <KpiCard
          label="Acara aktif"
          value={stats?.activeEvents ?? '—'}
          delta="total aktif"
          glyph="✦"
        />
        <KpiCard
          label="Laporan tertunda"
          value={stats?.pendingReports ?? '—'}
          delta="butuh perhatian"
          glyph="⚠"
          warn={(stats?.pendingReports ?? 0) > 0}
        />
      </div>

      {/* Two columns */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1.4fr 1fr', gap: 22 }}>
        {/* Recent activity */}
        <div>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'baseline', marginBottom: 10,
          }}>
            <h2 className="masthead" style={{ margin: 0, fontSize: 18 }}>Kegiatan Terkini</h2>
          </div>
          <hr className="rule" />
          {(activity ?? []).map(r => (
            <div key={r.id} style={{
              display: 'flex', gap: 12, padding: '12px 0',
              borderBottom: '0.5px solid var(--border)',
              background: r.isReport ? 'rgba(139,58,42,0.05)' : 'transparent',
              paddingLeft: r.isReport ? 10 : 0, marginLeft: r.isReport ? -10 : 0,
              paddingRight: r.isReport ? 10 : 0,
            }}>
              <Avatar name={r.actorName} size={32} />
              <div style={{ flex: 1 }}>
                <div style={{
                  fontFamily: 'var(--font-body)', fontSize: 13.5,
                  lineHeight: 1.4, color: 'var(--ink-soft)',
                }}>
                  <span style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
                    {r.actorName}
                  </span>{' '}{r.action}{' '}
                  <span style={{
                    fontFamily: 'var(--font-display)', color: 'var(--ink)', fontStyle: 'italic',
                  }}>
                    {r.target}
                  </span>
                </div>
                <div style={{
                  marginTop: 2, fontFamily: 'var(--font-meta)', fontSize: 9.5,
                  color: 'var(--ink-mute)',
                }}>
                  {new Date(r.createdAt).toLocaleString('id-ID')}
                  {r.isReport && (
                    <span style={{ color: 'var(--brick)' }}> · ⚠ Dilaporkan</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right column */}
        <div>
          <h2 className="masthead" style={{ margin: 0, fontSize: 18, marginBottom: 10 }}>
            Acara Berikutnya
          </h2>
          <hr className="rule" />
          {upcomingEvent ? (
            <div style={{
              background: '#3a2a1f', color: '#e8c97a', padding: 18, marginTop: 12,
            }}>
              <div style={{
                fontFamily: 'var(--font-meta)', fontSize: 9, opacity: 0.7,
                letterSpacing: '0.15em', textTransform: 'uppercase',
              }}>
                {new Date(upcomingEvent.startTime).toLocaleDateString('id-ID', {
                  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                })}
              </div>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 22, marginTop: 6, lineHeight: 1.1,
              }}>
                {upcomingEvent.title}
              </div>
              <div style={{
                marginTop: 12, fontFamily: 'var(--font-body)', fontSize: 12.5, opacity: 0.85,
              }}>
                {upcomingEvent.location}
              </div>
              <div style={{
                marginTop: 14, display: 'flex', justifyContent: 'space-between',
                fontFamily: 'var(--font-meta)', fontSize: 10,
              }}>
                <span>
                  {upcomingEvent.rsvpCount} peminat
                </span>
                <Link href={`/events/${upcomingEvent.id}/edit`}>
                  <span style={{ color: '#e8b04b', cursor: 'pointer' }}>Kelola →</span>
                </Link>
              </div>
            </div>
          ) : (
            <p style={{
              marginTop: 16, fontFamily: 'var(--font-body)',
              fontStyle: 'italic', color: 'var(--ink-mute)',
            }}>
              Tidak ada acara mendatang.
            </p>
          )}

          {/* Quick actions */}
          <h2 className="masthead" style={{ margin: '22px 0 10px', fontSize: 18 }}>Aksi Cepat</h2>
          <hr className="rule" />
          {[
            { label: `Tinjau ${stats?.pendingReports ?? 0} laporan`, icon: '⚠', href: '/stories' },
            { label: 'Kelola anggota', icon: '◉', href: '/members' },
            { label: 'Sunting acara berikutnya', icon: '✦', href: '/events' },
            { label: 'Lihat heatmap Jepara', icon: '◎', href: '/map' },
          ].map(a => (
            <Link key={a.href} href={a.href} style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 0', borderBottom: '0.5px solid var(--border)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ color: 'var(--brick)' }}>{a.icon}</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 14 }}>{a.label}</span>
                </div>
                <span style={{ color: 'var(--brick)', fontSize: 14 }}>→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AdminShell>
  )
}

export default function DashboardPage() {
  return <AdminGuard><Dashboard /></AdminGuard>
}
