'use client'
import { Avatar } from '../ui/Avatar'

type Comment = {
  id: string; content?: string | null; reaction?: string | null; createdAt: string
  user: { id: string; name: string; avatarUrl?: string }
  replies?: Comment[]
}

const REACTION_LABELS: Record<string, string> = {
  INDAH: 'Indah', MEMBUKA: 'Membuka', HANGAT: 'Hangat', MEMBUAT_BERPIKIR: 'Membuat Berpikir', PILU: 'Pilu',
  RESONANSI: 'Resonansi', TERCERAHKAN: 'Tercerahkan', CINTA: 'Cinta', PERTANYAAN: 'Pertanyaan',
}

function CommentItem({
  comment, authorId, currentUserId, isReply = false, onReply, onReport,
}: {
  comment: Comment; authorId?: string; currentUserId?: string; isReply?: boolean
  onReply?: (id: string, name: string) => void
  onReport?: (id: string) => void
}) {
  return (
    <div style={{ display: 'flex', gap: 10, padding: isReply ? '8px 0 8px 36px' : '10px 0', borderTop: '0.5px solid var(--border)' }}>
      <Avatar name={comment.user.name} size={28} />
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--ink)' }}>
            {comment.user.name}
            {comment.user.id === authorId && (
              <span style={{ marginLeft: 6, fontSize: 9, padding: '1px 5px', background: 'var(--brick)', color: 'var(--paper-3)', fontFamily: 'var(--font-meta)' }}>
                Penulis
              </span>
            )}
          </span>
          <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-faint)' }}>
            {new Date(comment.createdAt).toLocaleDateString('id-ID')}
          </span>
        </div>
        {comment.reaction && (
          <div style={{ marginTop: 3, fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--brick)' }}>
            {REACTION_LABELS[comment.reaction] ?? comment.reaction}
          </div>
        )}
        {comment.content && (
          <div style={{ marginTop: 3, fontFamily: 'var(--font-body)', fontSize: 13.5, lineHeight: 1.45, color: 'var(--ink-soft)', fontStyle: 'italic' }}>
            "{comment.content}"
          </div>
        )}
        <div style={{ display: 'flex', gap: 12, marginTop: 5 }}>
          {!isReply && onReply && (
            <button
              onClick={() => onReply(comment.id, comment.user.name)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)', letterSpacing: '0.05em', padding: 0 }}
            >
              ↩ Balas
            </button>
          )}
          {onReport && currentUserId && comment.user.id !== currentUserId && (
            <button
              onClick={() => onReport(comment.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-faint)', letterSpacing: '0.04em', padding: 0 }}
            >
              Laporkan
            </button>
          )}
        </div>
        {comment.replies?.map(r => (
          <CommentItem key={r.id} comment={r} authorId={authorId} currentUserId={currentUserId} isReply onReport={onReport} />
        ))}
      </div>
    </div>
  )
}

export function CommentThread({
  comments, authorId, currentUserId, onReply, onReport,
}: {
  comments: Comment[]; authorId?: string; currentUserId?: string
  onReply?: (id: string, name: string) => void
  onReport?: (id: string) => void
}) {
  if (comments.length === 0) {
    return <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--ink-mute)', fontStyle: 'italic', padding: '16px 0' }}>Belum ada komentar.</p>
  }
  return (
    <div>
      {comments.map(c => (
        <CommentItem
          key={c.id}
          comment={c}
          authorId={authorId}
          currentUserId={currentUserId}
          onReply={onReply}
          onReport={onReport}
        />
      ))}
    </div>
  )
}
