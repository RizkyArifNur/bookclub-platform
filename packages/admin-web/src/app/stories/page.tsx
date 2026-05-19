'use client'
import { useState } from 'react'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { Avatar } from '@/components/ui/Avatar'
import { useAdminStories } from '@/lib/queries/stories'
import { useAdminReports, useUpdateReport } from '@/lib/queries/reports'
import Link from 'next/link'

const TABS = [
  { label: 'Semua Cerita', value: 'stories' },
  { label: 'Laporan Pending', value: 'reports' },
]

function StoriesModeration() {
  const [tab, setTab] = useState('reports')
  const { data: storiesData, isLoading: storiesLoading } = useAdminStories({})
  const { data: reportsData, isLoading: reportsLoading } = useAdminReports({ status: 'PENDING' })
  const updateReport = useUpdateReport()

  return (
    <AdminShell breadcrumb="Pengelolaan · Cerita">
      <div style={{ marginBottom: 18 }}>
        <div className="smallcaps" style={{ marginBottom: 4 }}>
          {reportsData?.total ?? 0} laporan tertunda
        </div>
        <h1 className="masthead" style={{ margin: 0, fontSize: 32 }}>Moderasi Konten</h1>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {TABS.map(t => (
          <button key={t.value} onClick={() => setTab(t.value)} style={{
            padding: '6px 16px',
            background: tab === t.value ? 'var(--ink)' : 'transparent',
            color: tab === t.value ? 'var(--paper-3)' : 'var(--ink-soft)',
            border: tab === t.value ? 'none' : '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 10, cursor: 'pointer',
          }}>
            {t.label}
            {t.value === 'reports' && (reportsData?.total ?? 0) > 0 && (
              <span style={{
                marginLeft: 6, background: 'var(--brick)', color: 'var(--paper-3)',
                padding: '1px 5px', borderRadius: 2, fontSize: 8,
              }}>
                {reportsData?.total}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === 'reports' && (
        <div style={{ background: 'var(--paper-2)', border: '0.5px solid var(--ink)' }}>
          {reportsLoading && (
            <div style={{ padding: 32, textAlign: 'center', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
              Memuat…
            </div>
          )}
          {(reportsData?.reports ?? []).length === 0 && !reportsLoading && (
            <div style={{ padding: 32, textAlign: 'center', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
              Tidak ada laporan tertunda.
            </div>
          )}
          {(reportsData?.reports ?? []).map((r, i, arr) => (
            <div key={r.id} style={{
              padding: '14px 20px',
              borderBottom: i < arr.length - 1 ? '0.5px solid var(--border)' : 'none',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{
                      fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.06em',
                      textTransform: 'uppercase', color: 'var(--brick)',
                      border: '0.5px solid var(--brick)', padding: '1px 6px',
                    }}>
                      {r.targetType}
                    </span>
                    <span style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
                      {new Date(r.createdAt).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--ink)' }}>
                    {r.reason}
                  </div>
                  <div style={{
                    marginTop: 4, fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)',
                  }}>
                    dilaporkan oleh {r.reporter.name}
                  </div>
                  {r.targetType === 'STORY' && (
                    <Link href={`/stories/${r.targetId}`} style={{
                      display: 'inline-block', marginTop: 8,
                      fontFamily: 'var(--font-meta)', fontSize: 10,
                      color: 'var(--brick)', textDecoration: 'underline',
                    }}>
                      Tinjau cerita →
                    </Link>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0, marginLeft: 16 }}>
                  <button onClick={() => updateReport.mutate({ id: r.id, status: 'RESOLVED' })} style={{
                    padding: '5px 10px', background: 'var(--ink)', color: 'var(--paper-3)',
                    border: 'none', fontFamily: 'var(--font-meta)', fontSize: 9,
                    letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer',
                  }}>
                    Selesaikan
                  </button>
                  <button onClick={() => updateReport.mutate({ id: r.id, status: 'DISMISSED' })} style={{
                    padding: '5px 10px', border: '0.5px solid var(--ink-mute)',
                    fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.06em',
                    textTransform: 'uppercase', cursor: 'pointer', background: 'transparent',
                    color: 'var(--ink-soft)',
                  }}>
                    Abaikan
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'stories' && (
        <div style={{ background: 'var(--paper-2)', border: '0.5px solid var(--ink)' }}>
          {storiesLoading && (
            <div style={{ padding: 32, textAlign: 'center', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
              Memuat…
            </div>
          )}
          {(storiesData?.stories ?? []).map((s, i, arr) => (
            <div key={s.id} style={{
              padding: '12px 20px', display: 'flex', gap: 16, alignItems: 'center',
              borderBottom: i < arr.length - 1 ? '0.5px solid var(--border)' : 'none',
            }}>
              <Avatar name={s.author.name} size={32} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>{s.title}</div>
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginTop: 2 }}>
                  {s.author.name} · {s.type}
                  {s._count.reports > 0 && (
                    <span style={{ color: 'var(--brick)', marginLeft: 8 }}>
                      ⚠ {s._count.reports} laporan
                    </span>
                  )}
                </div>
              </div>
              <span style={{
                fontFamily: 'var(--font-meta)', fontSize: 9,
                color: s.status === 'HIDDEN' ? 'var(--brick)' : 'var(--ink-mute)',
                border: `0.5px solid ${s.status === 'HIDDEN' ? 'var(--brick)' : 'var(--ink-mute)'}`,
                padding: '2px 8px', textTransform: 'uppercase',
              }}>
                {s.status}
              </span>
              <Link href={`/stories/${s.id}`} style={{
                fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--brick)',
                textDecoration: 'none',
              }}>
                Tinjau →
              </Link>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  )
}

export default function StoriesPage() {
  return <AdminGuard><StoriesModeration /></AdminGuard>
}
