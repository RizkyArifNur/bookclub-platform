'use client'
import { useHighlightComments } from '../../lib/queries/stories'
import { CommentThread } from './CommentThread'

type Props = {
  storyId:     string
  highlightId: string
  showReply:   boolean
  onComment:   () => void
  onReply:     (commentId: string, userName: string) => void
}

export function HighlightCommentSection({ storyId, highlightId, showReply, onComment, onReply }: Props) {
  const { data: comments = [], isLoading } = useHighlightComments(storyId, highlightId)

  return (
    <div style={{ marginTop: 10, paddingLeft: 12, borderLeft: '2px solid var(--brick)' }}>
      {isLoading ? (
        <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', padding: '6px 0' }}>Memuat...</div>
      ) : (
        <CommentThread comments={comments} onReply={showReply ? onReply : undefined} />
      )}
      {showReply && (
        <button
          onClick={onComment}
          style={{ marginTop: 6, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--brick)', letterSpacing: '0.05em', padding: 0 }}
        >
          ✎ Tulis komentar
        </button>
      )}
    </div>
  )
}
