'use client'
import { useState } from 'react'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { Avatar } from '@/components/ui/Avatar'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useAdminUsers } from '@/lib/queries/users'
import { useIsMobile } from '@/lib/useIsMobile'
import Link from 'next/link'

const STATUS_FILTERS = [
  { label: 'Semua', value: '' },
  { label: 'Aktif', value: 'ACTIVE' },
  { label: 'Dibekukan', value: 'FROZEN' },
  { label: 'Dibanned', value: 'BANNED' },
]

function MembersList() {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const { data, isLoading } = useAdminUsers({ status, page })
  const isMobile = useIsMobile()

  return (
    <AdminShell breadcrumb="Pengelolaan · Anggota">
      <div style={{ marginBottom: 18 }}>
        <div className="smallcaps" style={{ marginBottom: 4 }}>
          {data?.total ?? '…'} anggota terdaftar
        </div>
        <h1 className="masthead" style={{ margin: 0, fontSize: 32 }}>Daftar Anggota</h1>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, alignItems: 'center' }}>
        {STATUS_FILTERS.map(f => (
          <button key={f.value} onClick={() => { setStatus(f.value); setPage(1) }} style={{
            padding: '6px 12px',
            background: status === f.value ? 'var(--ink)' : 'transparent',
            color: status === f.value ? 'var(--paper-3)' : 'var(--ink-soft)',
            border: status === f.value ? 'none' : '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 10, cursor: 'pointer',
          }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Table / Cards */}
      <div style={{ background: 'var(--paper-2)', border: '0.5px solid var(--ink)' }}>
        {/* Desktop header */}
        {!isMobile && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '2.2fr 1.2fr 1fr 1fr 1fr 1.2fr 0.6fr',
            padding: '10px 16px', gap: 10,
            borderBottom: '0.5px solid var(--ink)',
            background: 'var(--paper)',
          }}>
            {['Nama', 'Asal', 'Bergabung', 'Cerita', 'Rak', 'Status', ''].map((h, i) => (
              <div key={i} className="smallcaps" style={{ fontSize: 9 }}>{h}</div>
            ))}
          </div>
        )}

        {isLoading && (
          <div style={{ padding: 32, textAlign: 'center', fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
            Memuat…
          </div>
        )}

        {(data?.users ?? []).map((u, i) => isMobile ? (
          // Mobile card
          <Link key={u.id} href={`/members/${u.id}`} style={{ textDecoration: 'none' }}>
            <div style={{
              padding: '12px 16px', display: 'flex', gap: 12, alignItems: 'center',
              borderBottom: i === (data?.users.length ?? 0) - 1 ? 'none' : '0.5px solid var(--border)',
              background: u.status === 'BANNED' ? 'rgba(139,58,42,0.03)' : 'transparent',
            }}>
              <Avatar name={u.name} size={36} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--ink)',
                  textDecoration: u.status === 'BANNED' ? 'line-through' : 'none',
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>
                  {u.name}
                </div>
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginTop: 2 }}>
                  {u.kecamatan ?? '—'} · {u._count.stories} cerita
                </div>
              </div>
              <StatusBadge status={u.status} />
            </div>
          </Link>
        ) : (
          // Desktop row
          <div key={u.id} style={{
            display: 'grid',
            gridTemplateColumns: '2.2fr 1.2fr 1fr 1fr 1fr 1.2fr 0.6fr',
            padding: '10px 16px', gap: 10, alignItems: 'center',
            borderBottom: i === (data?.users.length ?? 0) - 1 ? 'none' : '0.5px solid var(--border)',
            background: u.status === 'BANNED' ? 'rgba(139,58,42,0.03)' : 'transparent',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar name={u.name} size={28} />
              <div>
                <div style={{
                  fontFamily: 'var(--font-display)', fontSize: 14,
                  color: u.status === 'BANNED' ? 'var(--ink-faint)' : 'var(--ink)',
                  textDecoration: u.status === 'BANNED' ? 'line-through' : 'none',
                }}>
                  {u.name}
                </div>
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>
                  {u.role}
                </div>
              </div>
            </div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-soft)' }}>{u.kecamatan ?? '—'}</div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)' }}>
              {new Date(u.createdAt).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })}
            </div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-soft)' }}>{u._count.stories}</div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-soft)' }}>{u._count.bookReads}</div>
            <StatusBadge status={u.status} />
            <Link href={`/members/${u.id}`} style={{ textAlign: 'right', color: 'var(--ink-mute)', textDecoration: 'none', fontFamily: 'var(--font-meta)' }}>···</Link>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {(data?.pages ?? 0) > 1 && (
        <div style={{
          marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span className="smallcaps" style={{ fontSize: 10 }}>
            Halaman {page} dari {data?.pages}
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{
              minWidth: 28, padding: '5px 8px', fontFamily: 'var(--font-meta)', fontSize: 11,
              border: '0.5px solid var(--ink-mute)', background: 'transparent',
              color: 'var(--ink-soft)', cursor: 'pointer',
            }}>‹</button>
            <button onClick={() => setPage(p => Math.min(data?.pages ?? 1, p + 1))}
              disabled={page === (data?.pages ?? 1)} style={{
                minWidth: 28, padding: '5px 8px', fontFamily: 'var(--font-meta)', fontSize: 11,
                border: '0.5px solid var(--ink-mute)', background: 'transparent',
                color: 'var(--ink-soft)', cursor: 'pointer',
              }}>›</button>
          </div>
        </div>
      )}
    </AdminShell>
  )
}

export default function MembersPage() {
  return <AdminGuard><MembersList /></AdminGuard>
}
