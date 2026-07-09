'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useStoriesFeed } from '../../lib/queries/stories'
import { TabBar }  from '../../components/ui/TabBar'
import { StoryBubble } from '../../components/ui/Avatar'
import { StoryListRowSkeleton } from '../../components/ui/skeletons'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']

const TOPIC_TAGS = [
  { label: 'Memoar',   bg: 'var(--pink)',     fg: 'var(--ink)',   rot: '-2deg' },
  { label: 'Puisi',    bg: 'var(--lime)',      fg: 'var(--ink)',   rot: '1.5deg' },
  { label: 'Cerpen',   bg: 'var(--ink)',       fg: 'var(--paper)', rot: '-1deg' },
  { label: 'Laut',     bg: 'var(--lavender)',  fg: 'var(--ink)',   rot: '2deg' },
  { label: 'Ukir',     bg: 'var(--paper-3)',   fg: 'var(--ink)',   rot: '-2.5deg' },
  { label: 'Rumah',    bg: 'var(--lime)',      fg: 'var(--ink)',   rot: '1deg' },
  { label: 'Nostalgia',bg: 'var(--lavender)',  fg: 'var(--ink)',   rot: '-1.5deg' },
  { label: 'Cinta',    bg: 'var(--ink)',       fg: 'var(--paper)', rot: '0.5deg' },
]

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

  const sorted = [...filtered].sort((a, b) => b._count.reactions - a._count.reactions)

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88, animation: 'screen-in .35s cubic-bezier(.2,.7,.3,1) both' }}>

      {/* Header */}
      <div style={{ padding: '18px 22px 0' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 24, color: 'var(--ink)', marginBottom: 14 }}>
          Jelajah
        </div>

        {/* Search bar */}
        <div style={{
          display:     'flex',
          alignItems:  'center',
          gap:          10,
          border:      '1.5px solid var(--border)',
          borderRadius: 999,
          padding:     '10px 16px',
          background:  'var(--paper)',
        }}>
          <SearchIcon />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Cari cerita, penulis, tema…"
            style={{
              flex:       1,
              background: 'transparent',
              border:     'none',
              outline:    'none',
              fontFamily: 'var(--font-meta)',
              fontSize:    13,
              color:      'var(--ink)',
            }}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-mute)', fontSize: 16, lineHeight: 1, padding: 0 }}
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Topic pills */}
      {!query && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '16px 22px 0' }}>
          {TOPIC_TAGS.map(t => (
            <button
              key={t.label}
              onClick={() => setQuery(t.label)}
              style={{
                background:  t.bg,
                color:       t.fg,
                fontFamily:  'var(--font-display)',
                fontStyle:   'italic',
                fontSize:     13.5,
                padding:     '7px 16px',
                borderRadius: 999,
                border:      'none',
                cursor:      'pointer',
                transform:   `rotate(${t.rot})`,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* Story list */}
      <div style={{ padding: '20px 22px 0' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 18, color: 'var(--ink)', marginBottom: 6 }}>
          {query ? `Hasil "${query}" · ${filtered.length} cerita` : 'Paling diapresiasi'}
        </div>

        {isLoading && [0, 1, 2, 3].map(i => <StoryListRowSkeleton key={i} />)}

        {sorted.map((s, i) => (
          <Link key={s.id} href={`/stories/${s.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
            <div style={{
              display:     'flex',
              gap:          14,
              padding:     '12px 0',
              borderBottom:'1px solid var(--border)',
              alignItems:  'center',
              animation:   `card-in .3s ${i * 0.04}s cubic-bezier(.2,.7,.3,1) both`,
            }}>
              {/* Word-bubble avatar */}
              <StoryBubble title={s.title} size={44} />

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14.5, lineHeight: 1.15, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {s.title}
                </div>
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10.5, color: 'var(--ink-mute)', marginTop: 3 }}>
                  {s.author.name} — {s._count.reactions} reaksi
                </div>
              </div>

              {/* Faint roman numeral rank */}
              <span style={{
                fontFamily: 'var(--font-display)',
                fontStyle:  'italic',
                fontWeight:  700,
                fontSize:    18,
                color:      'var(--border)',
                flexShrink:  0,
              }}>
                {ROMAN[i] ?? String(i + 1)}
              </span>
            </div>
          </Link>
        ))}
      </div>

      <TabBar />
    </div>
  )
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--ink-faint)" strokeWidth="1.8">
      <circle cx="11" cy="11" r="6"/><path d="M20 20l-5-5"/>
    </svg>
  )
}
