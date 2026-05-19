'use client'
import { use } from 'react'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { useAdminStory, useUpdateStoryStatus } from '@/lib/queries/stories'

export const dynamic = 'force-static'

function StoryReview({ id }: { id: string }) {
  const { data: story, isLoading } = useAdminStory(id)
  const updateStatus = useUpdateStoryStatus()

  if (isLoading || !story) {
    return (
      <AdminShell breadcrumb="Pengelolaan · Cerita · …">
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
          Memuat…
        </p>
      </AdminShell>
    )
  }

  return (
    <AdminShell
      breadcrumb={`Pengelolaan · Cerita · ${story.title}`}
      action={
        <div style={{ display: 'flex', gap: 6 }}>
          {story.status === 'HIDDEN' ? (
            <button onClick={() => updateStatus.mutate({ id, status: 'PUBLISHED' })} style={{
              padding: '7px 14px', background: 'var(--ink)', color: 'var(--paper-3)',
              border: 'none', fontFamily: 'var(--font-meta)', fontSize: 10,
              letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer',
            }}>
              Tampilkan Kembali
            </button>
          ) : (
            <button onClick={() => updateStatus.mutate({ id, status: 'HIDDEN' })} style={{
              padding: '7px 14px', background: 'var(--brick)', color: 'var(--paper-3)',
              border: 'none', fontFamily: 'var(--font-meta)', fontSize: 10,
              letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer',
            }}>
              Sembunyikan Cerita
            </button>
          )}
        </div>
      }
    >
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div className="smallcaps" style={{ marginBottom: 8 }}>
          {story.type} · oleh {story.author.name}
          {story._count.reports > 0 && (
            <span style={{ color: 'var(--brick)', marginLeft: 12 }}>
              ⚠ {story._count.reports} laporan
            </span>
          )}
        </div>
        <h1 className="masthead" style={{ margin: '0 0 6px', fontSize: 32, lineHeight: 1.1 }}>
          {story.title}
        </h1>
        <hr className="rule" style={{ margin: '16px 0' }} />
        <div style={{
          fontFamily: 'var(--font-body)', fontSize: 16, lineHeight: 1.8,
          color: 'var(--ink-soft)', whiteSpace: 'pre-wrap',
        }}>
          {story.content}
        </div>
      </div>
    </AdminShell>
  )
}

export default function StoryReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return <AdminGuard><StoryReview id={id} /></AdminGuard>
}
