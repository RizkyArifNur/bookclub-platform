'use client'
import { useState, use, useEffect } from 'react'
import { useRouter }  from 'next/navigation'
import {
  useStory, useStoryHighlights, useStoryComments,
  useReactToStory, useMarkRead, useCreateHighlight,
  useCreateStoryComment, useCreateHighlightComment, useDeleteStory,
} from '../../../lib/queries/stories'
import { useAuth }                 from '../../../lib/auth'
import { TabBar }                  from '../../../components/ui/TabBar'
import { HighlightPopover }        from '../../../components/story/HighlightPopover'
import { CommentComposer }         from '../../../components/story/CommentComposer'
import { CommentThread }           from '../../../components/story/CommentThread'
import { HighlightCommentSection } from '../../../components/story/HighlightCommentSection'
import { ReportModal }             from '../../../components/story/ReportModal'
import { DeleteConfirmModal }      from '../../../components/story/DeleteConfirmModal'
import { RichContent }             from '../../../components/editor/RichContent'
import { StoryDetailSkeleton }     from '../../../components/ui/skeletons'

function useReadingProgress() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    function update() {
      const el = document.getElementById('story-content')
      if (!el) return
      const rect  = el.getBoundingClientRect()
      const total = el.offsetHeight - window.innerHeight
      const gone  = Math.max(0, -rect.top)
      setProgress(total > 0 ? Math.min(100, (gone / total) * 100) : 100)
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])
  return progress
}

const TYPE_LABELS: Record<string, string> = {
  CERPEN: 'Cerpen', PUISI: 'Puisi', ESAI: 'Esai', LAINNYA: 'Lainnya',
}

export default function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }   = use(params)
  const router   = useRouter()
  const { user } = useAuth()
  const { data: story, error, isLoading: storyLoading } = useStory(id)
  const { data: highlights = [] } = useStoryHighlights(id)
  const { data: comments  = [] } = useStoryComments(id)

  const reactMutation       = useReactToStory()
  const markReadMutation    = useMarkRead()
  const addHighlight        = useCreateHighlight()
  const addComment          = useCreateStoryComment()
  const addHighlightComment = useCreateHighlightComment()
  const deleteMutation      = useDeleteStory()

  const [composerMode,      setComposerMode]    = useState<null | 'story' | 'highlight'>(null)
  const [showDeleteModal,   setShowDeleteModal]  = useState(false)
  const [reportTarget,      setReportTarget]     = useState<{ type: 'STORY' | 'COMMENT'; id: string } | null>(null)
  const [pendingSelection,  setPending]          = useState<any>(null)
  const [pendingHighlightId, setPendingHlId]    = useState<string | null>(null)
  const [replyingToId,      setReplyingToId]     = useState<string | null>(null)
  const [replyingToName,    setReplyingToName]   = useState<string | null>(null)
  const [expandedHighlightId, setExpandedHl]    = useState<string | null>(null)
  const [activeTab,         setActiveTab]        = useState<'cerita' | 'sorotan'>('cerita')

  const progress = useReadingProgress()

  useState(() => { if (story) markReadMutation.mutate(id) })

  const requiresAuth = (error as any)?.status === 403
  if (requiresAuth) {
    return (
      <div style={{ minHeight: '100svh', background: 'var(--paper)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 32px', gap: 24 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 48, color: 'var(--lavender)' }}>◉</div>
        <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, textAlign: 'center', color: 'var(--ink)' }}>
          Tulisan untuk Anggota
        </h1>
        <p style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 14.5, lineHeight: 1.6, color: 'var(--ink-soft)', fontStyle: 'italic', textAlign: 'center', maxWidth: 280 }}>
          Tulisan ini hanya dapat dibaca oleh anggota yang telah masuk.
        </p>
        <button
          onClick={() => router.push('/login')}
          style={{ padding: '12px 28px', background: 'var(--pink)', color: '#fff', border: 'none', borderRadius: 999, fontFamily: 'var(--font-meta)', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
        >
          Masuk Sekarang
        </button>
        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)' }}>
          ← Kembali
        </button>
      </div>
    )
  }

  if (!story) {
    return (
      <div style={{ minHeight: '100svh', background: 'var(--paper)' }}>
        {storyLoading && <StoryDetailSkeleton />}
      </div>
    )
  }

  function requireLogin(action: () => void) {
    if (!user) { router.push('/login'); return }
    action()
  }

  function handleHighlight(sel: any) {
    requireLogin(() => addHighlight.mutate({ storyId: id, ...sel }))
  }

  async function handleCommentOpen(sel: any) {
    if (!user) { router.push('/login'); return }
    const h = await addHighlight.mutateAsync({ storyId: id, ...sel })
    setPendingHlId((h as any).id)
    setPending(sel)
    setReplyingToId(null)
    setReplyingToName(null)
    setComposerMode('highlight')
  }

  function openStoryReply(commentId: string, userName: string) {
    setReplyingToId(commentId)
    setReplyingToName(userName)
    setComposerMode('story')
  }

  function openHighlightComment(highlightId: string, parentId?: string, parentName?: string) {
    setPendingHlId(highlightId)
    setReplyingToId(parentId ?? null)
    setReplyingToName(parentName ?? null)
    setComposerMode('highlight')
  }

  function closeComposer() {
    setComposerMode(null)
    setPending(null)
    setPendingHlId(null)
    setReplyingToId(null)
    setReplyingToName(null)
  }

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88, position: 'relative' }}>

      {/* ── Sticky reader header ── */}
      <div style={{ position: 'sticky', top: 0, zIndex: 40, background: 'var(--paper)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 22px 8px' }}>
          {/* Back arrow */}
          <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink)', display: 'flex', alignItems: 'center', padding: 0 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M15 5l-7 7 7 7"/>
            </svg>
          </button>

          {/* Reading progress bar */}
          <div style={{ flex: 1, height: 3, margin: '0 16px', background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ height: '100%', background: 'var(--pink)', width: `${progress}%`, transition: 'width 0.1s linear', borderRadius: 2 }} />
          </div>

          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            {user && story.isOwnedByMe && (
              <>
                <button
                  onClick={() => router.push(`/stories/${id}/edit`)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--pink)', padding: 0 }}
                >
                  Sunting
                </button>
                <button
                  onClick={() => setShowDeleteModal(true)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)', padding: 0 }}
                >
                  Hapus
                </button>
              </>
            )}
            <BookmarkIcon />
          </div>
        </div>
      </div>

      {/* ── Story header ── */}
      <div style={{ padding: '20px 26px 0', textAlign: 'center' }}>
        {/* Type badge */}
        <span style={{
          background:   'var(--lavender)',
          color:        'var(--ink)',
          fontFamily:   'var(--font-meta)',
          fontWeight:    700,
          fontSize:      10,
          letterSpacing:'0.04em',
          padding:      '3px 10px',
          borderRadius:  6,
          display:      'inline-block',
        }}>
          {TYPE_LABELS[story.type] ?? story.type}
        </span>

        {/* Title */}
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 31, lineHeight: 1.0, color: 'var(--ink)', margin: '14px 0 10px' }}>
          {story.title}
        </h1>

        {/* Author / date / time */}
        <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-faint)', lineHeight: 1.5 }}>
          {story.author.name}
          {story.isAnonymous && <span style={{ marginLeft: 6, color: 'var(--ink-faint)' }}>· anonim</span>}
          {' — '}
          {new Date(story.createdAt ?? '').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
          {' — '}
          {story.readMinutes} mnt baca
        </div>
      </div>

      {/* ── Story body ── */}
      <div id="story-content" style={{ padding: '20px 26px 0', userSelect: 'text', position: 'relative' }}>
        <RichContent content={story.content} />
        <HighlightPopover onHighlight={handleHighlight} onComment={handleCommentOpen} />
      </div>

      {/* ── Reactions + comments bar ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 26px', borderTop: '1px solid var(--border)', marginTop: 16 }}>
        <button
          onClick={() => requireLogin(() => reactMutation.mutate(id))}
          style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          <span style={{
            width:           32,
            height:          32,
            borderRadius:   '50%',
            background:     'var(--pink)',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            color:          '#fff',
            fontSize:        15,
          }}>♥</span>
          <span style={{ fontFamily: 'var(--font-meta)', fontSize: 12, color: 'var(--ink)' }}>
            {story._count.reactions} apresiasi
          </span>
        </button>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {user && !story.isOwnedByMe && (
            <button
              onClick={() => setReportTarget({ type: 'STORY', id: story.id })}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-faint)', padding: 0 }}
            >
              ⚑ Laporkan
            </button>
          )}
          <button
            onClick={() => requireLogin(() => setComposerMode('story'))}
            style={{
              background:  'var(--lime)',
              color:       'var(--ink)',
              border:      'none',
              padding:     '7px 14px',
              borderRadius: 999,
              fontFamily:  'var(--font-meta)',
              fontSize:     11,
              fontWeight:   700,
              cursor:      'pointer',
            }}
          >
            Komentar {comments.length > 0 ? comments.length : ''}
          </button>
        </div>
      </div>

      {/* ── Comments / highlights tab ── */}
      <div style={{ padding: '0 22px' }}>
        <div style={{ display: 'flex', gap: 4, background: 'var(--paper-2)', borderRadius: 999, padding: 4, marginBottom: 16 }}>
          {(['cerita', 'sorotan'] as const).map(t => (
            <button key={t} onClick={() => setActiveTab(t)} style={{
              flex:        1,
              padding:    '8px 0',
              textAlign:  'center',
              background:  activeTab === t ? '#fff' : 'transparent',
              boxShadow:   activeTab === t ? '0 1px 4px rgba(20,20,20,.1)' : 'none',
              border:     'none',
              borderRadius: 999,
              cursor:     'pointer',
              fontFamily: 'var(--font-meta)',
              fontSize:    12,
              fontWeight:  700,
              color:       activeTab === t ? (t === 'sorotan' ? 'var(--ink)' : 'var(--ink)') : 'var(--ink-faint)',
            }}>
              {t === 'cerita'
                ? `Umum · ${comments.length}`
                : `Sorotan · ${highlights.length}`}
            </button>
          ))}
        </div>

        {activeTab === 'cerita' && (
          <>
            <CommentThread
              comments={comments}
              authorId={story.author.id ?? ''}
              currentUserId={user?.id}
              onReply={user ? openStoryReply : undefined}
              onReport={user ? (commentId) => setReportTarget({ type: 'COMMENT', id: commentId }) : undefined}
            />
            {user && (
              <button
                onClick={() => { setReplyingToId(null); setReplyingToName(null); setComposerMode('story') }}
                style={{ marginTop: 8, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--pink)', letterSpacing: '0.05em', padding: 0 }}
              >
                ✎ Tulis komentar
              </button>
            )}
          </>
        )}

        {activeTab === 'sorotan' && (
          <div>
            {highlights.length === 0 && (
              <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 14, color: 'var(--ink-mute)', padding: '16px 0', margin: 0 }}>
                Belum ada sorotan. Pilih teks untuk menyoroti.
              </p>
            )}
            {highlights.map((h: any) => (
              <div key={h.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                {h.isEdited && (
                  <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--pink)', marginBottom: 4 }}>
                    Author telah mengedit bagian ini
                  </div>
                )}
                <blockquote style={{ margin: '0 0 6px', padding: '6px 10px', background: 'var(--paper-2)', borderLeft: '3px solid var(--lime)', fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 11.5, lineHeight: 1.45, color: 'var(--ink-mute)' }}>
                  "{h.text}"
                </blockquote>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
                    {h.user.name}
                  </span>
                  <button
                    onClick={() => setExpandedHl(expandedHighlightId === h.id ? null : h.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)', letterSpacing: '0.05em', padding: 0 }}
                  >
                    {expandedHighlightId === h.id ? '▲ Tutup' : `▼ ${h._count.comments} komentar`}
                  </button>
                </div>
                {expandedHighlightId === h.id && (
                  <HighlightCommentSection
                    storyId={id}
                    highlightId={h.id}
                    showReply={!!user}
                    onComment={() => openHighlightComment(h.id)}
                    onReply={(commentId, userName) => openHighlightComment(h.id, commentId, userName)}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {composerMode && (
        <CommentComposer
          type={composerMode}
          highlightText={composerMode === 'highlight' ? pendingSelection?.text : undefined}
          replyingToName={replyingToName ?? undefined}
          onSubmit={body =>
            composerMode === 'highlight' && pendingHighlightId
              ? addHighlightComment.mutateAsync({ storyId: id, highlightId: pendingHighlightId, parentId: replyingToId ?? undefined, ...body }).then(() => {})
              : addComment.mutateAsync({ storyId: id, parentId: replyingToId ?? undefined, ...body }).then(() => {})
          }
          onClose={closeComposer}
        />
      )}

      {reportTarget && (
        <ReportModal
          targetType={reportTarget.type}
          targetId={reportTarget.id}
          storyId={id}
          onClose={() => setReportTarget(null)}
        />
      )}

      {showDeleteModal && (
        <DeleteConfirmModal
          storyTitle={story.title}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={() => deleteMutation.mutate(id, {
            onSuccess: () => router.push('/'),
            onError:   () => setShowDeleteModal(false),
          })}
          isPending={deleteMutation.isPending}
        />
      )}

      <TabBar />
    </div>
  )
}

function BookmarkIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 3h12v18l-6-4-6 4V3z"/>
    </svg>
  )
}
