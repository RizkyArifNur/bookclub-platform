'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCreateStory, usePublishStory } from '../../lib/queries/stories'
import { Rule } from '../../components/ui/Rule'

export const dynamic = 'force-static'

export default function WritePage() {
  const router  = useRouter()
  const create  = useCreateStory()
  const publish = usePublishStory()
  const [title,   setTitle]   = useState('')
  const [content, setContent] = useState('')
  const [type,    setType]    = useState('CERPEN')

  async function handlePublish() {
    const story = await create.mutateAsync({ title, content: content as unknown as Record<string, unknown>, type })
    await publish.mutateAsync(story.id)
    router.push(`/stories/${story.id}`)
  }

  async function handleDraft() {
    await create.mutateAsync({ title, content: content as unknown as Record<string, unknown>, type })
    router.push('/me')
  }

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingTop: 56, paddingBottom: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 18px 8px' }}>
        <button onClick={() => router.back()} className="smallcaps" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink)' }}>
          ← Batal
        </button>
        <span className="masthead" style={{ fontSize: 14 }}>Tulis</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={handleDraft} disabled={create.isPending} style={{ background: 'none', border: '0.5px solid var(--ink)', padding: '6px 12px', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink)' }}>
            Draf
          </button>
          <button onClick={handlePublish} disabled={!title || !content || create.isPending} style={{ background: 'var(--brick)', border: 'none', padding: '6px 12px', color: 'var(--paper-3)', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer' }}>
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
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Mulai menulis..."
          style={{ display: 'block', width: '100%', minHeight: 'calc(100svh - 200px)', background: 'transparent', border: 'none', fontFamily: 'var(--font-body)', fontSize: 16, lineHeight: 1.7, color: 'var(--ink-soft)', outline: 'none', resize: 'none', boxSizing: 'border-box' }}
        />
      </div>
    </div>
  )
}
