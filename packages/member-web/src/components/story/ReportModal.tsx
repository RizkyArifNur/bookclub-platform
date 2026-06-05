'use client'
import { useState } from 'react'
import { useReportStory, useReportComment } from '../../lib/queries/stories'

const PRESET_REASONS = [
  'Tidak pantas / vulgar',
  'Spam atau promosi',
  'Mengandung kekerasan',
  'Melanggar privasi',
]

interface ReportModalProps {
  targetType: 'STORY' | 'COMMENT'
  targetId: string
  storyId: string
  onClose: () => void
}

export function ReportModal({ targetType, targetId, storyId, onClose }: ReportModalProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const [custom, setCustom]     = useState('')
  const [done, setDone]         = useState(false)
  const [error, setError]       = useState(false)

  const reportStory   = useReportStory()
  const reportComment = useReportComment()

  const isPending = reportStory.isPending || reportComment.isPending

  const finalReason = selected && custom
    ? `${selected} — ${custom}`
    : selected ?? custom

  const canSubmit = !!finalReason.trim() && !isPending

  async function handleSubmit() {
    if (!canSubmit) return
    setError(false)
    try {
      if (targetType === 'STORY') {
        await reportStory.mutateAsync({ id: targetId, reason: finalReason })
      } else {
        await reportComment.mutateAsync({ storyId, commentId: targetId, reason: finalReason })
      }
      setDone(true)
      setTimeout(onClose, 2500)
    } catch {
      setError(true)
    }
  }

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
        {done ? (
          <div style={{ padding: '24px 0', textAlign: 'center' }}>
            <div className="smallcaps" style={{ color: 'var(--brick)', fontSize: 11, letterSpacing: '0.1em' }}>
              ✓ Laporan terkirim
            </div>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-mute)', fontStyle: 'italic', marginTop: 8 }}>
              Terima kasih. Tim kami akan meninjau laporan ini.
            </p>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span className="smallcaps" style={{ fontSize: 10, letterSpacing: '0.1em' }}>Laporkan Konten</span>
              <button
                onClick={onClose}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--ink-mute)', lineHeight: 1, padding: '0 4px' }}
              >
                ×
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              {PRESET_REASONS.map(r => (
                <button
                  key={r}
                  onClick={() => setSelected(prev => prev === r ? null : r)}
                  style={{
                    padding: '6px 12px',
                    background: selected === r ? 'var(--ink)' : 'transparent',
                    color: selected === r ? 'var(--paper-3)' : 'var(--ink-soft)',
                    border: `0.5px solid ${selected === r ? 'var(--ink)' : 'var(--ink-mute)'}`,
                    fontFamily: 'var(--font-meta)', fontSize: 10,
                    letterSpacing: '0.04em', cursor: 'pointer',
                  }}
                >
                  {r}
                </button>
              ))}
            </div>

            <div style={{ marginBottom: 18 }}>
              <div className="smallcaps" style={{ fontSize: 9, marginBottom: 6 }}>Alasan lainnya (opsional)</div>
              <textarea
                value={custom}
                onChange={e => setCustom(e.target.value)}
                maxLength={500}
                rows={3}
                placeholder="Jelaskan lebih lanjut..."
                style={{
                  width: '100%', background: 'var(--paper)',
                  border: '0.5px solid var(--ink-mute)',
                  padding: '8px 10px', fontFamily: 'var(--font-body)',
                  fontSize: 14, color: 'var(--ink)',
                  resize: 'vertical', boxSizing: 'border-box',
                }}
              />
            </div>

            {error && (
              <div style={{ marginBottom: 10, fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--brick)', textAlign: 'center' }}>
                Gagal mengirim laporan. Silakan coba lagi.
              </div>
            )}
            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              style={{
                width: '100%', padding: '12px',
                background: canSubmit ? 'var(--brick)' : 'var(--paper-2)',
                color: canSubmit ? 'var(--paper-3)' : 'var(--ink-mute)',
                border: canSubmit ? 'none' : '0.5px solid var(--ink-mute)',
                fontFamily: 'var(--font-meta)', fontSize: 11,
                letterSpacing: '0.08em', textTransform: 'uppercase',
                cursor: canSubmit ? 'pointer' : 'default',
              }}
            >
              {isPending ? 'Mengirim...' : 'Kirim Laporan'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
