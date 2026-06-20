'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useStoriesFeed } from '../../lib/queries/stories'
import { Rule }   from '../../components/ui/Rule'
import { TabBar } from '../../components/ui/TabBar'
import { StoryListRowSkeleton } from '../../components/ui/skeletons'

const TRENDING_TAGS = ['Cerpen', 'Puisi', 'Esai', 'Jepara', 'Alam', 'Keluarga', 'Cinta', 'Nostalgia']

export default function ExplorePage() {
  const [query, setQuery] = useState('')
  const { data, isLoading } = useStoriesFeed()
  const allStories = data?.pages.flatMap(p => p.stories) ?? []
  const q = query.toLowerCase()
  const filtered = query
    ? allStories.filter(s =>
        s.title.toLowerCase().includes(q) ||
        s.author.name.toLowerCase().includes(q) ||
        s.type.toLowerCase().includes(q)
      )
    : allStories

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88 }}>
      <div style={{ padding: '14px 22px 0' }}>
        <div className="masthead" style={{ fontSize: 28, marginBottom: 12 }}>Jelajah</div>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Cari cerita atau penulis..."
          style={{ width: '100%', background: 'var(--paper-2)', border: '0.5px solid var(--ink-mute)', padding: '10px 14px', fontFamily: 'var(--font-body)', fontSize: 15, color: 'var(--ink)', boxSizing: 'border-box', outline: 'none' }}
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', color: 'var(--ink-mute)', padding: 0 }}
          >
            ← Semua cerita
          </button>
        )}
      </div>

      {!query && (
        <div style={{ padding: '18px 22px 0' }}>
          <div className="smallcaps" style={{ marginBottom: 10 }}>Topik Populer</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {TRENDING_TAGS.map(tag => (
              <button key={tag} onClick={() => setQuery(tag)} style={{ padding: '6px 12px', border: '0.5px solid var(--ink-mute)', background: 'transparent', fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-soft)', cursor: 'pointer' }}>
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ padding: '18px 22px 0' }}>
        {query && (
          <div className="smallcaps" style={{ marginBottom: 10 }}>
            Hasil untuk "{query}" — {filtered.length} cerita
          </div>
        )}
        {!query && <div className="smallcaps" style={{ marginBottom: 10 }}>Semua Cerita</div>}
        <Rule thin style={{ marginBottom: 12 }} />
        {isLoading && [0, 1, 2, 3].map(i => <StoryListRowSkeleton key={i} />)}
        {filtered.map(s => (
          <Link key={s.id} href={`/stories/${s.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
            <div style={{ padding: '10px 0', borderBottom: '0.5px solid var(--border)' }}>
              <div className="masthead" style={{ fontSize: 16, lineHeight: 1.15 }}>{s.title}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <span className="smallcaps">{s.author.name}</span>
                <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>{s.type}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <TabBar />
    </div>
  )
}
