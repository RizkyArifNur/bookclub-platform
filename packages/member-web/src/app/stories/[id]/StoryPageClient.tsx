'use client'
import { useState, use } from 'react'
import { useRouter }   from 'next/navigation'
import { useStory, useStoryHighlights, useStoryComments, useReactToStory, useMarkRead, useCreateHighlight, useCreateStoryComment, useCreateHighlightComment, useDeleteStory } from '../../../lib/queries/stories'
import { useAuth }          from '../../../lib/auth'
import { Fleuron }          from '../../../components/ui/Fleuron'
import { Rule }             from '../../../components/ui/Rule'
import { TabBar }           from '../../../components/ui/TabBar'
import { HighlightPopover }        from '../../../components/story/HighlightPopover'
import { CommentComposer }          from '../../../components/story/CommentComposer'
import { CommentThread }            from '../../../components/story/CommentThread'
import { HighlightCommentSection }  from '../../../components/story/HighlightCommentSection'
import { ReportModal } from '../../../components/story/ReportModal'
import { RichContent } from '../../../components/editor/RichContent'
import { StoryDetailSkeleton } from '../../../components/ui/skeletons'

export default function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }      = use(params)
  const router      = useRouter()
  const { user }    = useAuth()
  const { data: story, error, isLoading: storyLoading }  = useStory(id)
  const { data: highlights = [] } = useStoryHighlights(id)
  const { data: comments  = [] } = useStoryComments(id)

  const reactMutation       = useReactToStory()
  const markReadMutation    = useMarkRead()
  const addHighlight        = useCreateHighlight()
  const addComment          = useCreateStoryComment()
  const addHighlightComment = useCreateHighlightComment()
  const deleteMutation      = useDeleteStory()

  const [composerMode, setComposerMode]       = useState<null | 'story' | 'highlight'>(null)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [reportTarget, setReportTarget] = useState<{ type: 'STORY' | 'COMMENT'; id: string } | null>(null)
  const [pendingSelection, setPending]         = useState<any>(null)
  const [pendingHighlightId, setPendingHlId]  = useState<string | null>(null)
  const [replyingToId, setReplyingToId]        = useState<string | null>(null)
  const [replyingToName, setReplyingToName]    = useState<string | null>(null)
  const [expandedHighlightId, setExpandedHl]  = useState<string | null>(null)
  const [activeTab, setActiveTab]             = useState<'cerita' | 'sorotan'>('cerita')

  useState(() => { if (story) markReadMutation.mutate(id) })

  // INTERNAL story accessed without login
  const requiresAuth = (error as any)?.status === 403
  if (requiresAuth) {
    return (
      <div style={{ minHeight: '100svh', background: 'var(--paper)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 32px', gap: 24 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 48, color: 'var(--brick)' }}>◉</div>
        <h1 className="masthead" style={{ margin: 0, fontSize: 24, textAlign: 'center' }}>Tulisan untuk Anggota</h1>
        <p style={{ margin: 0, fontFamily: 'var(--font-body)', fontSize: 14.5, lineHeight: 1.6, color: 'var(--ink-soft)', fontStyle: 'italic', textAlign: 'center', maxWidth: 280 }}>
          Tulisan ini hanya dapat dibaca oleh anggota yang telah masuk.
        </p>
        <button
          onClick={() => router.push('/login')}
          style={{ padding: '12px 28px', background: 'var(--brick)', color: 'var(--paper-3)', border: 'none', fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer' }}
        >
          Masuk Sekarang
        </button>
        <button onClick={() => router.back()} className="smallcaps" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-mute)', fontSize: 10 }}>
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
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingTop: 56, paddingBottom: 88, position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 18px 8px' }}>
        <button onClick={() => router.back()} className="smallcaps" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink)' }}>
          ← Kembali
        </button>
        <span className="masthead" style={{ fontSize: 14, letterSpacing: '0.04em' }}>Bookclub Jepara</span>
        {user && story.isOwnedByMe ? (
          confirmingDelete ? (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>Yakin hapus?</span>
              <button
                onClick={() => deleteMutation.mutate(id, { onSuccess: () => router.push('/'), onError: () => setConfirmingDelete(false) })}
                disabled={deleteMutation.isPending}
                className="smallcaps"
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 9, color: 'var(--brick)' }}
              >
                Ya, Hapus
              </button>
              <button
                onClick={() => setConfirmingDelete(false)}
                className="smallcaps"
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 9, color: 'var(--ink-mute)' }}
              >
                Batal
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <button
                onClick={() => router.push(`/stories/${id}/edit`)}
                className="smallcaps"
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--brick)' }}
              >
                ✎ Sunting
              </button>
              <button
                onClick={() => setConfirmingDelete(true)}
                className="smallcaps"
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink-mute)' }}
              >
                × Hapus
              </button>
            </div>
          )
        ) : (
          <div />
        )}
      </div>
      <Rule thin style={{ margin: '0 18px' }} />

      <div style={{ padding: '24px 22px 0', textAlign: 'center' }}>
        <div className="smallcaps" style={{ color: 'var(--brick)' }}>{story.type}</div>
        <h1 className="masthead" style={{ marginTop: 8, marginBottom: 8, fontSize: 30, lineHeight: 1.05 }}>
          {story.title}
        </h1>
        <div style={{ display: 'flex', justifyContent: 'center' }}><Fleuron size={14} /></div>
        <div className="smallcaps" style={{ marginTop: 8 }}>
          oleh <span style={{ color: 'var(--ink)' }}>{story.author.name}</span>
          {story.isAnonymous && (
            <span style={{ color: 'var(--ink-mute)', marginLeft: 6, fontSize: 9 }}>· anonim</span>
          )}
        </div>
        <div style={{ marginTop: 6, fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
          {story.readMinutes} menit baca &nbsp;·&nbsp; {story._count.reactions} reaksi
        </div>
      </div>

      <div id="story-content" style={{ padding: '14px 22px 0', userSelect: 'text', position: 'relative' }}>
        <RichContent content={story.content} />
        <HighlightPopover onHighlight={handleHighlight} onComment={handleCommentOpen} />
      </div>

      <div style={{ padding: '14px 22px 0' }}>
        <Rule thin />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
          <button
            onClick={() => requireLogin(() => reactMutation.mutate(id))}
            style={{ display: 'flex', gap: 12, alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--brick)' }}>❦</span>
            <span style={{ fontFamily: 'var(--font-meta)', fontSize: 11 }}>{story._count.reactions} apresiasi</span>
          </button>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            {user && !story.isOwnedByMe && (
              <button
                onClick={() => setReportTarget({ type: 'STORY', id: story.id })}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.04em' }}
              >
                ⚑ Laporkan
              </button>
            )}
            <button
              onClick={() => requireLogin(() => setComposerMode('story'))}
              style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-soft)', fontFamily: 'var(--font-meta)', fontSize: 11 }}
            >
              ✎ {user ? 'Komentar' : 'Masuk untuk komentar'}
            </button>
          </div>
        </div>
        <Rule thin />
      </div>

      <div style={{ padding: '18px 22px 0' }}>
        <div style={{ display: 'flex', borderBottom: '0.5px solid var(--ink)', marginBottom: 12 }}>
          {(['cerita', 'sorotan'] as const).map(t => (
            <button key={t} onClick={() => setActiveTab(t)} style={{
              flex: 1, padding: '10px 0', textAlign: 'center', background: 'none', border: 'none', cursor: 'pointer',
              borderBottom: activeTab === t ? '2px solid var(--brick)' : 'none', marginBottom: -1,
              fontFamily: 'var(--font-display)', fontSize: 14,
              color: activeTab === t ? 'var(--brick)' : 'var(--ink-mute)',
            }}>
              {t === 'cerita' ? `Diskusi Cerita (${comments.length})` : `Sorotan Kalimat (${highlights.length})`}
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
                style={{ marginTop: 8, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--brick)', letterSpacing: '0.05em', padding: 0 }}
              >
                ✎ Tulis komentar
              </button>
            )}
          </>
        )}
        {activeTab === 'sorotan' && (
          <div>
            {highlights.length === 0 && (
              <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--ink-mute)', fontStyle: 'italic', padding: '16px 0' }}>
                Belum ada sorotan. Pilih teks untuk menyoroti.
              </p>
            )}
            {highlights.map((h: any) => (
              <div key={h.id} style={{ padding: '12px 0', borderBottom: '0.5px solid var(--border)' }}>
                {h.isEdited && (
                  <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--brick)', marginBottom: 4 }}>
                    Author telah mengedit bagian ini
                  </div>
                )}
                <blockquote style={{ borderLeft: '3px solid var(--brick)', paddingLeft: 10, margin: '0 0 6px', fontFamily: 'var(--font-body)', fontSize: 14, fontStyle: 'italic', color: 'var(--ink-soft)' }}>
                  "{h.text}"
                </blockquote>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
                    {h.user.name}
                  </span>
                  <button
                    onClick={() => setExpandedHl(expandedHighlightId === h.id ? null : h.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)', letterSpacing: '0.05em' }}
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
      <TabBar />
    </div>
  )
}
