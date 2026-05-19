'use client'
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCreateStory, usePublishStory } from '../../lib/queries/stories'
import { Rule } from '../../components/ui/Rule'
import { RichEditor } from '../../components/editor/RichEditor'
import type { Editor } from '@tiptap/react'

export const dynamic = 'force-static'

export default function WritePage() {
  const router  = useRouter()
  const create  = useCreateStory()
  const publish = usePublishStory()
  const [title,   setTitle]   = useState('')
  const [type,    setType]    = useState('CERPEN')
  const [isEmpty, setIsEmpty] = useState(true)
  const editorRef = useRef<Editor | null>(null)

  function handleReady(editor: Editor)  { editorRef.current = editor }
  function handleUpdate(editor: Editor) { setIsEmpty(editor.isEmpty) }

  async function handlePublish() {
    if (!editorRef.current) return
    const content = editorRef.current.getJSON()
    const story = await create.mutateAsync({ title, content, type })
    await publish.mutateAsync(story.id)
    router.push(`/stories/${story.id}`)
  }

  async function handleDraft() {
    if (!editorRef.current) return
    const content = editorRef.current.getJSON()
    await create.mutateAsync({ title, content, type })
    router.push('/me')
  }

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingTop: 56 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 18px 8px' }}>
        <button onClick={() => router.back()} className="smallcaps" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink)' }}>
          ← Batal
        </button>
        <span className="masthead" style={{ fontSize: 14 }}>Tulis</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={handleDraft} disabled={create.isPending} style={{ background: 'none', border: '0.5px solid var(--ink)', padding: '6px 12px', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink)' }}>
            Draf
          </button>
          <button onClick={handlePublish} disabled={!title || isEmpty || create.isPending} style={{ background: 'var(--brick)', border: 'none', padding: '6px 12px', color: 'var(--paper-3)', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer' }}>
            Terbitkan
          </button>
        </div>
      </div>
      <Rule thin style={{ margin: '0 18px' }} />

      <div style={{ padding: '22px 22px 0' }}>
        <select value={type} onChange={e => setType(e.target.value)} style={{ fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', background: 'transparent', border: '0.5px solid var(--ink-mute)', padding: '4px 8px', marginBottom: 16, color: 'var(--ink-mute)' }}>
          {['CERPEN', 'PUISI', 'ESAI', 'LAINNYA'].map(t => <option key={t}>{t}</option>)}
        </select>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Judul tulisanmu..."
          style={{ display: 'block', width: '100%', background: 'transparent', border: 'none', borderBottom: '1px solid var(--ink)', paddingBottom: 8, marginBottom: 22, fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--ink)', outline: 'none', boxSizing: 'border-box' }}
        />
        <RichEditor onReady={handleReady} onUpdate={handleUpdate} />
      </div>
    </div>
  )
}
