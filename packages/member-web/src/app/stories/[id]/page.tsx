'use client'
import { useState, use } from 'react'
import { useRouter }   from 'next/navigation'
import { useStory, useStoryHighlights, useStoryComments, useReactToStory, useMarkRead, useCreateHighlight, useCreateStoryComment } from '../../../lib/queries/stories'
import { Fleuron }          from '../../../components/ui/Fleuron'
import { Rule }             from '../../../components/ui/Rule'
import { TabBar }           from '../../../components/ui/TabBar'
import { HighlightPopover } from '../../../components/story/HighlightPopover'
import { CommentComposer }  from '../../../components/story/CommentComposer'
import { CommentThread }    from '../../../components/story/CommentThread'

export const dynamic = 'force-static'

export default function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }      = use(params)
  const router      = useRouter()
  const { data: story }      = useStory(id)
  const { data: highlights = [] } = useStoryHighlights(id)
  const { data: comments  = [] } = useStoryComments(id)

  const reactMutation    = useReactToStory()
  const markReadMutation = useMarkRead()
  const addHighlight     = useCreateHighlight()
  const addComment       = useCreateStoryComment()

  const [composerMode, setComposerMode] = useState<null | 'story' | 'highlight'>(null)
  const [pendingSelection, setPending]  = useState<any>(null)
  const [activeTab, setActiveTab]       = useState<'cerita' | 'sorotan'>('cerita')

  useState(() => { if (story) markReadMutation.mutate(id) })

  if (!story) return <div style={{ minHeight: '100svh', background: 'var(--paper)' }} />

  function handleHighlight(sel: any) {
    addHighlight.mutate({ storyId: id, ...sel })
  }

  function handleCommentOpen(sel: any) {
    setPending(sel)
    setComposerMode('highlight')
  }

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingTop: 56, paddingBottom: 88, position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 18px 8px' }}>
        <button onClick={() => router.back()} className="smallcaps" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink)' }}>
          ← Kembali
        </button>
        <span className="masthead" style={{ fontSize: 14, letterSpacing: '0.04em' }}>Pustaka</span>
        <div />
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
        </div>
        <div style={{ marginTop: 6, fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
          {story.readMinutes} menit baca &nbsp;·&nbsp; {story._count.reactions} reaksi
        </div>
      </div>

      <div id="story-content" style={{ padding: '14px 22px 0', fontFamily: 'var(--font-body)', userSelect: 'text', position: 'relative' }}>
        {story.content.split('\n\n').map((para, i) => (
          <p key={i} style={{ margin: '0 0 14px', fontSize: 16, lineHeight: 1.55, color: 'var(--ink-soft)', textAlign: 'justify' }}>
            {i === 0 && (
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 56, lineHeight: 0.85, float: 'left', padding: '6px 8px 0 0', color: 'var(--brick)' }}>
                {para[0]}
              </span>
            )}
            {i === 0 ? para.slice(1) : para}
          </p>
        ))}
        <HighlightPopover onHighlight={handleHighlight} onComment={handleCommentOpen} />
      </div>

      <div style={{ padding: '14px 22px 0' }}>
        <Rule thin />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
          <button onClick={() => reactMutation.mutate(id)} style={{ display: 'flex', gap: 12, alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--brick)' }}>❦</span>
            <span style={{ fontFamily: 'var(--font-meta)', fontSize: 11 }}>{story._count.reactions} apresiasi</span>
          </button>
          <button onClick={() => setComposerMode('story')} style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-soft)', fontFamily: 'var(--font-meta)', fontSize: 11 }}>
            ✎ Komentar
          </button>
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
        {activeTab === 'cerita' && <CommentThread comments={comments} authorId={story.author.id} />}
        {activeTab === 'sorotan' && (
          <div>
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
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
                  {h.user.name} · {h._count.comments} komentar
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {composerMode && (
        <CommentComposer
          type={composerMode}
          highlightText={composerMode === 'highlight' ? pendingSelection?.text : undefined}
          onSubmit={body => addComment.mutateAsync({ storyId: id, ...body }).then(() => {})}
          onClose={() => { setComposerMode(null); setPending(null) }}
        />
      )}
      <TabBar />
    </div>
  )
}
