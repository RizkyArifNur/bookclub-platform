'use client'
import { useRef, useState, use, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useStory, useUpdateStory, usePublishStory, useDeleteStory } from '../../../../lib/queries/stories'
import { useAuth } from '../../../../lib/auth'
import { Rule } from '../../../../components/ui/Rule'
import { RichEditor } from '../../../../components/editor/RichEditor'
import { RequireAuth } from '../../../../components/guards/RequireAuth'
import type { Editor } from '@tiptap/react'

function EditStoryForm({ id }: { id: string }) {
  const router  = useRouter()
  const { user } = useAuth()
  const { data: story, isLoading } = useStory(id)
  const update  = useUpdateStory()
  const publish = usePublishStory()
  const deleteMutation = useDeleteStory()
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const [title,       setTitle]       = useState('')
  const [type,        setType]        = useState('CERPEN')
  const [visibility,  setVisibility]  = useState<'PUBLIC' | 'INTERNAL'>('PUBLIC')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [isEmpty,     setIsEmpty]     = useState(false)
  const editorRef = useRef<Editor | null>(null)

  useEffect(() => {
    if (!story) return
    setTitle(story.title)
    setType(story.type)
    setVisibility(story.visibility)
    setIsAnonymous(story.isAnonymous)
  }, [story])

  function handleReady(editor: Editor)  { editorRef.current = editor; setIsEmpty(editor.isEmpty) }
  function handleUpdate(editor: Editor) { setIsEmpty(editor.isEmpty) }

  async function handleSave() {
    if (!editorRef.current || !story) return
    const content = editorRef.current.getJSON()
    await update.mutateAsync({ id, title, content, type, visibility, isAnonymous })
    if (story.status === 'DRAFT') await publish.mutateAsync(id)
    router.push(`/stories/${id}`)
  }

  if (isLoading || !story) {
    return <div style={{ minHeight: '100svh', background: 'var(--paper)' }} />
  }

  if (user && !story.isOwnedByMe) {
    return (
      <div style={{ minHeight: '100svh', background: 'var(--paper)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
          Kamu tidak bisa menyunting tulisan ini.
        </p>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingTop: 56 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 18px 8px' }}>
        <button onClick={() => router.back()} className="smallcaps" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink)' }}>
          ← Batal
        </button>
        <span className="masthead" style={{ fontSize: 14 }}>Sunting</span>
        <button onClick={handleSave} disabled={!title || isEmpty || update.isPending || publish.isPending} style={{ background: 'var(--brick)', border: 'none', padding: '6px 12px', color: 'var(--paper-3)', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer' }}>
          {story.status === 'DRAFT' ? 'Terbitkan' : 'Simpan'}
        </button>
      </div>
      <Rule thin style={{ margin: '0 18px' }} />

      <div style={{ padding: '16px 22px 0', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <select value={type} onChange={e => setType(e.target.value)} style={{ fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', background: 'transparent', border: '0.5px solid var(--ink-mute)', padding: '4px 8px', color: 'var(--ink-mute)', cursor: 'pointer' }}>
          {['CERPEN', 'PUISI', 'ESAI', 'LAINNYA'].map(t => <option key={t}>{t}</option>)}
        </select>

        <select
          value={visibility}
          onChange={e => setVisibility(e.target.value as 'PUBLIC' | 'INTERNAL')}
          style={{ fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', background: 'transparent', border: '0.5px solid var(--ink-mute)', padding: '4px 8px', color: 'var(--ink-mute)', cursor: 'pointer' }}
        >
          <option value="PUBLIC">◎ Publik</option>
          <option value="INTERNAL">◉ Anggota</option>
        </select>

        <select
          value={isAnonymous ? 'anon' : 'named'}
          onChange={e => setIsAnonymous(e.target.value === 'anon')}
          style={{ fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', background: 'transparent', border: '0.5px solid var(--ink-mute)', padding: '4px 8px', color: 'var(--ink-mute)', cursor: 'pointer' }}
        >
          <option value="named">◎ Nama Tampil</option>
          <option value="anon">◉ Anonim</option>
        </select>
      </div>

      <div style={{ padding: '16px 22px 0' }}>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Judul tulisanmu..."
          style={{ display: 'block', width: '100%', background: 'transparent', border: 'none', borderBottom: '1px solid var(--ink)', paddingBottom: 8, marginBottom: 22, fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--ink)', outline: 'none', boxSizing: 'border-box' }}
        />
        <RichEditor onReady={handleReady} onUpdate={handleUpdate} initialContent={story.content} />
      </div>

      <div style={{ padding: '32px 22px 24px' }}>
        {confirmingDelete ? (
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>Yakin hapus?</span>
            <button
              onClick={() => deleteMutation.mutate(id, { onSuccess: () => router.push('/me'), onError: () => setConfirmingDelete(false) })}
              disabled={deleteMutation.isPending}
              className="smallcaps"
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--brick)' }}
            >
              Ya, Hapus
            </button>
            <button
              onClick={() => setConfirmingDelete(false)}
              className="smallcaps"
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink-mute)' }}
            >
              Batal
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmingDelete(true)}
            className="smallcaps"
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink-mute)', padding: 0 }}
          >
            × Hapus Cerita
          </button>
        )}
      </div>
    </div>
  )
}

export default function EditStoryClient({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return (
    <RequireAuth>
      <EditStoryForm id={id} />
    </RequireAuth>
  )
}
