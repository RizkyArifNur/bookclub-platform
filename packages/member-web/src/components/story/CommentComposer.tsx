'use client'
import { useState } from 'react'
import { Rule } from '../ui/Rule'

const STORY_REACTIONS  = ['INDAH', 'MEMBUKA', 'HANGAT', 'MEMBUAT_BERPIKIR', 'PILU'] as const
const STORY_LABELS     = ['Indah', 'Membuka', 'Hangat', 'Membuat Berpikir', 'Pilu']
const HIGHLIGHT_REACTIONS = ['RESONANSI', 'TERCERAHKAN', 'CINTA', 'PERTANYAAN', 'PILU'] as const
const HIGHLIGHT_LABELS    = ['Resonansi', 'Tercerahkan', 'Cinta', 'Pertanyaan', 'Pilu']

type Props = {
  type:             'story' | 'highlight'
  highlightText?:   string
  replyingToName?:  string
  onSubmit:         (body: { content?: string; reaction?: string }) => Promise<void>
  onClose:          () => void
}

export function CommentComposer({ type, highlightText, replyingToName, onSubmit, onClose }: Props) {
  const [content,  setContent]  = useState('')
  const [reaction, setReaction] = useState<string | null>(null)
  const [loading,  setLoading]  = useState(false)

  const reactions = type === 'highlight' ? HIGHLIGHT_REACTIONS : STORY_REACTIONS
  const labels    = type === 'highlight' ? HIGHLIGHT_LABELS    : STORY_LABELS

  async function handleSubmit() {
    if (!content.trim() && !reaction) return
    setLoading(true)
    try {
      await onSubmit({ content: content.trim() || undefined, reaction: reaction ?? undefined })
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(31,22,17,0.6)', zIndex: 200, display: 'flex', alignItems: 'flex-end' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{ width: '100%', background: 'var(--paper)', borderTop: '1px solid var(--ink)', padding: '18px 22px 36px', maxHeight: '70vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
          <div>
            <span className="smallcaps">{type === 'highlight' ? 'Komentar Sorotan' : 'Komentar Cerita'}</span>
            {replyingToName && (
              <span style={{ marginLeft: 8, fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--brick)' }}>
                ↩ membalas {replyingToName}
              </span>
            )}
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-mute)', fontSize: 18 }}>×</button>
        </div>
        {highlightText && (
          <blockquote style={{ borderLeft: '3px solid var(--brick)', paddingLeft: 12, marginBottom: 16, fontFamily: 'var(--font-body)', fontSize: 14, fontStyle: 'italic', color: 'var(--ink-soft)' }}>
            "{highlightText}"
          </blockquote>
        )}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          {reactions.map((r, i) => (
            <button key={r} onClick={() => setReaction(reaction === r ? null : r)} style={{
              padding: '5px 12px',
              border:     reaction === r ? '1px solid var(--brick)' : '0.5px solid var(--ink-mute)',
              background: reaction === r ? 'var(--brick)'           : 'transparent',
              color:      reaction === r ? 'var(--paper-3)'         : 'var(--ink-soft)',
              fontFamily: 'var(--font-meta)', fontSize: 10.5, cursor: 'pointer',
            }}>
              {labels[i]}
            </button>
          ))}
        </div>
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Tulis komentarmu..."
          rows={4}
          style={{ width: '100%', background: 'var(--paper-2)', border: '0.5px solid var(--ink-mute)', padding: '10px 12px', fontFamily: 'var(--font-body)', fontSize: 15, color: 'var(--ink)', resize: 'none', boxSizing: 'border-box' }}
        />
        <button
          onClick={handleSubmit}
          disabled={loading || (!content.trim() && !reaction)}
          style={{ marginTop: 12, width: '100%', padding: '12px', background: 'var(--brick)', color: 'var(--paper-3)', border: 'none', fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer', opacity: loading || (!content.trim() && !reaction) ? 0.5 : 1 }}
        >
          {loading ? 'Mengirim...' : 'Kirim Komentar'}
        </button>
      </div>
    </div>
  )
}
