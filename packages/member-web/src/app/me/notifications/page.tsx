'use client'
import { useRouter } from 'next/navigation'
import { useNotifications, useMarkAllRead } from '../../../lib/queries/notifications'
import { Rule }   from '../../../components/ui/Rule'
import { TabBar } from '../../../components/ui/TabBar'
import { RequireAuth } from '../../../components/guards/RequireAuth'
import { NotificationRowSkeleton } from '../../../components/ui/skeletons'

export const dynamic = 'force-static'

const TYPE_LABELS: Record<string, string> = {
  COMMENT:         'mengomentari ceritamu',
  HIGHLIGHT_COMMENT: 'mengomentari sorotanmu',
  REACTION:        'mengapresiasi ceritamu',
  FOLLOW:          'mulai mengikutimu',
  NEW_EVENT:       'Acara baru tersedia',
  EVENT_REMINDER:  'Pengingat acara',
}

export default function NotificationsPage() {
  const router = useRouter()
  const { data: notifications = [], isLoading } = useNotifications()
  const markAll = useMarkAllRead()

  const unreadCount = notifications.filter((n: any) => !n.read).length

  return (
    <RequireAuth>
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 18px 8px' }}>
        <button onClick={() => router.back()} className="smallcaps" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink)' }}>
          ← Kembali
        </button>
        <span className="masthead" style={{ fontSize: 16 }}>Notifikasi</span>
        {unreadCount > 0 && (
          <button onClick={() => markAll.mutate()} className="smallcaps" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 9, color: 'var(--brick)' }}>
            Tandai Dibaca
          </button>
        )}
      </div>
      <Rule thin style={{ margin: '0 18px' }} />

      <div style={{ padding: '12px 22px 0' }}>
        {isLoading && [0, 1, 2].map(i => <NotificationRowSkeleton key={i} />)}
        {notifications.length === 0 && !isLoading && (
          <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)', textAlign: 'center', marginTop: 40 }}>
            Tidak ada notifikasi.
          </p>
        )}
        {notifications.map((n: any) => (
          <div key={n.id} style={{ padding: '12px 0', borderBottom: '0.5px solid var(--border)', opacity: n.read ? 0.6 : 1 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              {!n.read && (
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--brick)', flexShrink: 0, marginTop: 5 }} />
              )}
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--ink-soft)', lineHeight: 1.4 }}>
                  {TYPE_LABELS[n.type] ?? n.type}
                </div>
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)', marginTop: 4 }}>
                  {new Date(n.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <TabBar />
    </div>
    </RequireAuth>
  )
}
