'use client'
import { use } from 'react'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { Avatar } from '@/components/ui/Avatar'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useAdminUserDetail, useUpdateUserStatus } from '@/lib/queries/users'
import { useIsMobile } from '@/lib/useIsMobile'

function MemberDetail({ id }: { id: string }) {
  const { data: user, isLoading } = useAdminUserDetail(id)
  const updateStatus = useUpdateUserStatus()
  const isMobile = useIsMobile()

  if (isLoading || !user) {
    return (
      <AdminShell breadcrumb="Pengelolaan · Anggota · …">
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
          Memuat…
        </p>
      </AdminShell>
    )
  }

  function handleAction(status: string) {
    const reason = window.prompt(`Alasan ${status === 'BANNED' ? 'pemblokiran' : status === 'FROZEN' ? 'pembekuan' : 'aktivasi'} (opsional):`)
    if (reason === null) return
    updateStatus.mutate({ id, status, reason: reason || undefined })
  }

  return (
    <AdminShell
      breadcrumb={`Pengelolaan · Anggota · ${user.name}`}
      action={
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {user.status !== 'ACTIVE' && (
            <button onClick={() => handleAction('ACTIVE')} style={{
              padding: '7px 12px', border: '0.5px solid var(--ink)',
              fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
              textTransform: 'uppercase', cursor: 'pointer', background: 'transparent',
            }}>
              Aktifkan
            </button>
          )}
          {user.status !== 'FROZEN' && user.status !== 'BANNED' && (
            <button onClick={() => handleAction('FROZEN')} style={{
              padding: '7px 12px', border: '0.5px solid var(--brick)',
              color: 'var(--brick)', fontFamily: 'var(--font-meta)', fontSize: 10,
              letterSpacing: '0.06em', textTransform: 'uppercase',
              cursor: 'pointer', background: 'transparent',
            }}>
              Bekukan
            </button>
          )}
          {user.status !== 'BANNED' && (
            <button onClick={() => handleAction('BANNED')} style={{
              padding: '7px 14px', background: 'var(--brick)', color: 'var(--paper-3)',
              fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
              textTransform: 'uppercase', border: 'none', cursor: 'pointer',
            }}>
              ⚠ Banned
            </button>
          )}
        </div>
      }
    >
      {/* Identity */}
      <div style={{
        display: 'flex', gap: 24, alignItems: 'flex-start',
        paddingBottom: 22, borderBottom: '0.5px solid var(--ink)',
      }}>
        <Avatar name={user.name} size={88} />
        <div style={{ flex: 1 }}>
          {user.status !== 'ACTIVE' && (
            <div className="smallcaps" style={{ marginBottom: 6, color: '#a85c2a' }}>
              ⚠ <StatusBadge status={user.status} /> ·{' '}
              sejak {new Date(user.adminActions[0]?.createdAt ?? user.createdAt)
                .toLocaleDateString('id-ID')}
            </div>
          )}
          <h1 className="masthead" style={{ margin: 0, fontSize: 30, lineHeight: 1.05 }}>
            {user.name}
          </h1>
          <div className="smallcaps" style={{ marginTop: 4 }}>
            {user.kecamatan ?? 'Kecamatan tidak diset'} · {user.email}
          </div>
          {user.bio && (
            <p style={{
              margin: '10px 0 0', fontFamily: 'var(--font-body)', fontSize: 14,
              fontStyle: 'italic', color: 'var(--ink-soft)',
            }}>
              &ldquo;{user.bio}&rdquo;
            </p>
          )}
          <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, auto)', gap: isMobile ? '12px 24px' : 24 }}>
            {[
              ['Bergabung', new Date(user.createdAt).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })],
              ['Cerita', String(user._count.stories)],
              ['Rak buku', String(user._count.bookReads)],
              ['Acara dihadiri', String(user._count.eventRsvps)],
            ].map(([l, v]) => (
              <div key={l}>
                <div className="smallcaps" style={{ fontSize: 9 }}>{l}</div>
                <div className="masthead" style={{ fontSize: 18, marginTop: 2 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit log */}
      <div style={{ marginTop: 24 }}>
        <h2 className="masthead" style={{ margin: '0 0 10px', fontSize: 20 }}>Log Tindakan Admin</h2>
        <hr className="rule" />
        {user.adminActions.length === 0 && (
          <p style={{
            marginTop: 16, fontFamily: 'var(--font-body)',
            fontStyle: 'italic', color: 'var(--ink-mute)',
          }}>
            Belum ada tindakan admin.
          </p>
        )}
        {user.adminActions.map(a => (
          <div key={a.id} style={{
            padding: '12px 0', borderBottom: '0.5px solid var(--border)',
            display: 'flex', gap: 16, alignItems: 'flex-start',
          }}>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', minWidth: 120 }}>
              {new Date(a.createdAt).toLocaleDateString('id-ID')}
            </div>
            <div>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 14,
                color: a.action.includes('BAN') ? 'var(--brick)' : 'var(--ink)',
              }}>
                {a.action.replace(/_/g, ' ')}
              </div>
              {a.reason && (
                <div style={{
                  fontFamily: 'var(--font-body)', fontSize: 13,
                  color: 'var(--ink-soft)', fontStyle: 'italic', marginTop: 2,
                }}>
                  &ldquo;{a.reason}&rdquo;
                </div>
              )}
              <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginTop: 2 }}>
                oleh {a.admin.name}
              </div>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  )
}

export default function MemberDetailClient({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return <AdminGuard><MemberDetail id={id} /></AdminGuard>
}
