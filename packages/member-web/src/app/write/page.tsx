'use client'
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCreateStory, usePublishStory } from '../../lib/queries/stories'
import { RichEditor }    from '../../components/editor/RichEditor'
import { RequireAuth }   from '../../components/guards/RequireAuth'
import { useAuth }       from '../../lib/auth'
import type { Editor } from '@tiptap/react'

const TYPES = ['CERPEN', 'PUISI', 'ESAI', 'LAINNYA'] as const
const TYPE_LABELS: Record<string, string> = { CERPEN: 'Cerpen', PUISI: 'Puisi', ESAI: 'Esai', LAINNYA: 'Lainnya' }

export default function WritePage() {
  const router  = useRouter()
  const create  = useCreateStory()
  const publish = usePublishStory()
  const { user } = useAuth()

  const [title,        setTitle]        = useState('')
  const [type,         setType]         = useState<typeof TYPES[number]>('CERPEN')
  const [visibility,   setVisibility]   = useState<'PUBLIC' | 'INTERNAL'>('PUBLIC')
  const [isAnonymous,  setIsAnonymous]  = useState(false)
  const [isEmpty,      setIsEmpty]      = useState(true)
  const [showPublish,  setShowPublish]  = useState(false)
  const [publishing,   setPublishing]   = useState(false)
  const editorRef = useRef<Editor | null>(null)

  function handleReady(editor: Editor)  { editorRef.current = editor }
  function handleUpdate(editor: Editor) { setIsEmpty(editor.isEmpty) }

  async function handlePublish() {
    if (!editorRef.current || publishing) return
    setPublishing(true)
    try {
      const content = editorRef.current.getJSON()
      const story   = await create.mutateAsync({ title, content, type, visibility, isAnonymous })
      await publish.mutateAsync(story.id)
      window.history.replaceState(null, '', '/')
      router.push(`/stories/${story.id}`)
    } finally {
      setPublishing(false)
      setShowPublish(false)
    }
  }

  async function handleDraft() {
    if (!editorRef.current) return
    const content = editorRef.current.getJSON()
    await create.mutateAsync({ title, content, type, visibility, isAnonymous })
    router.push('/me')
  }

  const wordCount = editorRef.current?.storage?.characterCount?.words?.() ?? 0
  const readMin   = Math.max(1, Math.ceil(wordCount / 200))
  const canPublish = !!title && !isEmpty

  return (
    <RequireAuth>
      <div style={{ minHeight: '100svh', background: 'var(--paper)' }}>

        {/* Top bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 22px 8px', borderBottom: '1px solid var(--border)' }}>
          <button
            onClick={() => router.back()}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 13, color: 'var(--ink-mute)', padding: 0 }}
          >
            Batal
          </button>
          <span style={{ fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-faint)' }}>
            {create.isPending ? 'Menyimpan...' : 'Draf tersimpan'}
          </span>
          <button
            onClick={() => canPublish && setShowPublish(true)}
            disabled={!canPublish}
            style={{
              background:  canPublish ? 'var(--ink)' : 'var(--paper-3)',
              color:       canPublish ? 'var(--lime)' : 'var(--ink-faint)',
              border:      'none',
              padding:     '8px 16px',
              borderRadius: 999,
              fontFamily:  'var(--font-meta)',
              fontSize:     12,
              fontWeight:   700,
              cursor:       canPublish ? 'pointer' : 'not-allowed',
            }}
          >
            Terbitkan
          </button>
        </div>

        {/* Meta pills */}
        <div style={{ padding: '14px 22px 0', display: 'flex', flexWrap: 'wrap', gap: 7 }}>
          {/* Story type */}
          <span style={{
            background:  'var(--lavender)',
            color:       'var(--ink)',
            fontFamily:  'var(--font-meta)',
            fontWeight:   700,
            fontSize:     10,
            letterSpacing:'0.04em',
            padding:     '5px 10px',
            borderRadius: 6,
          }}>
            {TYPE_LABELS[type]} ▾
          </span>

          {/* Visibility */}
          <span style={{
            border:      '1.5px solid var(--border)',
            background:  'transparent',
            color:       'var(--ink)',
            fontFamily:  'var(--font-meta)',
            fontWeight:   600,
            fontSize:     10,
            padding:     '5px 10px',
            borderRadius: 6,
            display:     'inline-flex',
            alignItems:  'center',
            gap:          5,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: visibility === 'PUBLIC' ? 'var(--lime)' : 'var(--pink)', display: 'inline-block' }} />
            {visibility === 'PUBLIC' ? 'Publik' : 'Anggota'} ▾
          </span>

          {/* Author */}
          <span style={{
            border:      '1.5px solid var(--border)',
            background:  'transparent',
            color:       'var(--ink)',
            fontFamily:  'var(--font-meta)',
            fontWeight:   600,
            fontSize:     10,
            padding:     '5px 10px',
            borderRadius: 6,
          }}>
            Sebagai: {isAnonymous ? 'Anonim' : (user?.name ?? 'Kamu')} ▾
          </span>
        </div>

        {/* Title */}
        <div style={{ padding: '16px 22px 0' }}>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Judul tulisanmu…"
            style={{
              display:    'block',
              width:      '100%',
              background: 'transparent',
              border:     'none',
              outline:    'none',
              boxSizing:  'border-box',
              fontFamily: 'var(--font-display)',
              fontWeight:  800,
              fontSize:    28,
              lineHeight:  1.05,
              color:      'var(--ink)',
              caretColor: 'var(--pink)',
            }}
          />
          {(wordCount > 0 || title) && (
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10.5, color: 'var(--ink-faint)', marginTop: 4, marginBottom: 14 }}>
              {wordCount > 0 ? `${wordCount} kata · ${readMin} mnt baca` : ' '}
            </div>
          )}
          <RichEditor onReady={handleReady} onUpdate={handleUpdate} />
        </div>

        {/* Save as draft */}
        <div style={{ padding: '20px 22px 48px', display: 'flex', justifyContent: 'center' }}>
          <button
            onClick={handleDraft}
            disabled={create.isPending}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-faint)', letterSpacing: '0.05em' }}
          >
            Simpan sebagai draf
          </button>
        </div>

        {/* ── Publish settings bottom sheet ── */}
        {showPublish && (
          <>
            {/* Backdrop */}
            <div
              style={{ position: 'fixed', inset: 0, background: 'var(--ink)', opacity: 0.3, zIndex: 40 }}
              onClick={() => setShowPublish(false)}
            />

            {/* Dimmed story content peek at top — design shows content visible at 30% */}
            <div style={{
              position:     'fixed',
              bottom:        0,
              left:          0,
              right:         0,
              zIndex:        50,
              background:   '#ffffff',
              borderRadius: '26px 26px 0 0',
              boxShadow:    '0 -16px 48px rgba(20,20,20,.18)',
              padding:      '0 24px 48px',
              animation:    'sheet-up .35s cubic-bezier(.2,.7,.3,1) both',
            }}>
              {/* Drag handle */}
              <div style={{ display: 'flex', justifyContent: 'center', padding: '14px 0 20px' }}>
                <div style={{ width: 36, height: 4, borderRadius: 2, background: 'var(--border)' }} />
              </div>

              <h2 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontWeight: 600, fontSize: 20, color: 'var(--ink)', margin: '0 0 20px' }}>
                Terbitkan cerita
              </h2>

              {/* Type selector */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-faint)', marginBottom: 10 }}>
                  Jenis
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {TYPES.map(t => (
                    <button
                      key={t}
                      onClick={() => setType(t)}
                      style={{
                        padding:     '7px 14px',
                        borderRadius: 999,
                        border:       type === t ? '1.5px solid var(--lavender)' : '1px solid var(--border)',
                        background:   type === t ? 'var(--lavender)' : 'transparent',
                        color:       'var(--ink)',
                        fontFamily:  'var(--font-meta)',
                        fontSize:     11,
                        fontWeight:   type === t ? 700 : 400,
                        cursor:      'pointer',
                      }}
                    >
                      {TYPE_LABELS[t]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Visibility toggle */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, padding: '10px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-meta)', fontWeight: 600, fontSize: 12.5, color: 'var(--ink)' }}>
                    Siapa yang bisa membaca?
                  </div>
                  <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10.5, color: 'var(--ink-mute)', marginTop: 2 }}>
                    {visibility === 'PUBLIC' ? 'Semua orang, termasuk tamu' : 'Hanya anggota yang masuk'}
                  </div>
                </div>
                <button
                  onClick={() => setVisibility(v => v === 'PUBLIC' ? 'INTERNAL' : 'PUBLIC')}
                  style={{
                    padding:     '6px 12px',
                    borderRadius: 999,
                    border:      '1.5px solid var(--border)',
                    background:  'transparent',
                    fontFamily:  'var(--font-meta)',
                    fontSize:     11,
                    fontWeight:   600,
                    cursor:      'pointer',
                    color:       'var(--ink)',
                    display:    'flex',
                    alignItems: 'center',
                    gap:         6,
                  }}
                >
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: visibility === 'PUBLIC' ? 'var(--lime)' : 'var(--pink)', display: 'inline-block' }} />
                  {visibility === 'PUBLIC' ? 'Publik' : 'Anggota'}
                </button>
              </div>

              {/* Anonymous toggle */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-meta)', fontWeight: 600, fontSize: 12.5, color: 'var(--ink)' }}>
                    Terbitkan anonim?
                  </div>
                  <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10.5, color: 'var(--ink-mute)', marginTop: 2 }}>
                    {isAnonymous ? 'Nama tidak ditampilkan' : `Tampil sebagai ${user?.name ?? 'namamu'}`}
                  </div>
                </div>
                <button
                  onClick={() => setIsAnonymous(v => !v)}
                  style={{
                    width:       44,
                    height:      26,
                    borderRadius: 999,
                    border:      'none',
                    background:  isAnonymous ? 'var(--pink)' : 'var(--border)',
                    cursor:      'pointer',
                    position:   'relative',
                    transition:  'background .2s',
                    flexShrink:  0,
                  }}
                >
                  <span style={{
                    position:    'absolute',
                    top:          3,
                    left:         isAnonymous ? 21 : 3,
                    width:        20,
                    height:       20,
                    borderRadius: '50%',
                    background:  '#fff',
                    transition:  'left .2s',
                    boxShadow:   '0 1px 3px rgba(0,0,0,.2)',
                  }} />
                </button>
              </div>

              {/* Publish now button */}
              <button
                onClick={handlePublish}
                disabled={publishing}
                style={{
                  width:       '100%',
                  padding:     '15px',
                  background:  publishing ? 'var(--border)' : 'var(--ink)',
                  color:       'var(--lime)',
                  border:      'none',
                  borderRadius: 999,
                  fontFamily:  'var(--font-meta)',
                  fontSize:     13,
                  fontWeight:   700,
                  cursor:       publishing ? 'not-allowed' : 'pointer',
                }}
              >
                {publishing ? 'Menerbitkan...' : 'Terbitkan Sekarang'}
              </button>
            </div>
          </>
        )}
      </div>
    </RequireAuth>
  )
}
