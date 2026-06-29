'use client'

interface DeleteConfirmModalProps {
  storyTitle: string
  onClose: () => void
  onConfirm: () => void
  isPending: boolean
}

export function DeleteConfirmModal({ storyTitle, onClose, onConfirm, isPending }: DeleteConfirmModalProps) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.45)', display: 'flex',
        alignItems: 'flex-end',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', background: 'var(--paper)',
          borderTop: '0.5px solid var(--ink)',
          padding: '20px 22px 40px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span className="smallcaps" style={{ fontSize: 10, letterSpacing: '0.1em' }}>Hapus Cerita</span>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--ink-mute)', lineHeight: 1, padding: '0 4px' }}
          >
            ×
          </button>
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--ink)', marginTop: 16, marginBottom: 8 }}>
          {storyTitle}
        </div>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, fontStyle: 'italic', color: 'var(--ink-mute)', margin: '0 0 24px' }}>
          Cerita yang dihapus tidak dapat dikembalikan.
        </p>
        <button
          onClick={onConfirm}
          disabled={isPending}
          style={{
            width: '100%', padding: '13px',
            background: isPending ? 'var(--paper-2)' : 'var(--brick)',
            color: isPending ? 'var(--ink-mute)' : 'var(--paper-3)',
            border: isPending ? '0.5px solid var(--ink-mute)' : 'none',
            fontFamily: 'var(--font-meta)', fontSize: 11,
            letterSpacing: '0.08em', textTransform: 'uppercase' as const,
            cursor: isPending ? 'default' : 'pointer',
          }}
        >
          {isPending ? 'Menghapus...' : 'Ya, Hapus'}
        </button>
        <button
          onClick={onClose}
          style={{
            width: '100%', marginTop: 10, padding: '13px',
            background: 'transparent',
            border: '0.5px solid var(--ink-mute)',
            color: 'var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 11,
            letterSpacing: '0.08em', textTransform: 'uppercase' as const,
            cursor: 'pointer',
          }}
        >
          Batal
        </button>
      </div>
    </div>
  )
}
