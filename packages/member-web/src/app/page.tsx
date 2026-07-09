'use client'
import Link from 'next/link'
import { useStoriesFeed } from '../lib/queries/stories'
import { Masthead }       from '../components/ui/Masthead'
import { TabBar }         from '../components/ui/TabBar'
import { StoryCard }      from '../components/story/StoryCard'
import { StoryCardSkeleton } from '../components/ui/skeletons'

const BUBBLE_WORDS   = ['Laut', 'Senja', 'Rindu', 'Pulang']
const BUBBLE_COLORS  = ['var(--pink)', 'var(--lime)', 'var(--lavender)', 'var(--ink)']
const BUBBLE_FG      = ['var(--ink)', 'var(--ink)', 'var(--ink)', 'var(--paper)']
const BUBBLE_ROT     = [-8, 7, -5, 6]
const BUBBLE_ANIM    = [
  'floaty 3.8s ease-in-out infinite',
  'floaty2 4.2s ease-in-out infinite',
  'floaty 4.8s .8s ease-in-out infinite',
  'floaty2 3.6s .4s ease-in-out infinite',
]
const BUBBLE_POS: React.CSSProperties[] = [
  { top: 16,   left: 14 },
  { top: 30,   right: 18 },
  { bottom: 60, left: 12 },
  { bottom: 28, right: 20 },
]

export default function HomePage() {
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useStoriesFeed()
  const pages    = data?.pages ?? []
  const stories  = pages.flatMap(p => p.stories)
  const featured = stories[0]

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88 }}>
      <Masthead />

      {/* ── Hero card ── */}
      {!isLoading && featured && (
        <Link href={`/stories/${featured.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
          <div style={{ margin: '4px 13px 0', position: 'relative', borderRadius: 24, overflow: 'hidden', background: 'var(--paper-2)', height: 340 }}>
            {/* Floating word-bubbles */}
            {BUBBLE_WORDS.map((word, i) => (
              <span key={i} style={{
                position:       'absolute',
                ...BUBBLE_POS[i],
                width:           58,
                height:          58,
                borderRadius:   '50%',
                background:      BUBBLE_COLORS[i],
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                fontFamily:     'var(--font-display)',
                fontStyle:      'italic',
                fontSize:        12.5,
                color:           BUBBLE_FG[i],
                transform:      `rotate(${BUBBLE_ROT[i]}deg)`,
                animation:       BUBBLE_ANIM[i],
                textAlign:      'center',
                padding:        '0 6px',
                lineHeight:      1.2,
              }}>
                {word}
              </span>
            ))}

            {/* Center content */}
            <div style={{
              position:       'absolute',
              inset:           0,
              display:        'flex',
              flexDirection:  'column',
              alignItems:     'center',
              justifyContent: 'center',
              textAlign:      'center',
              padding:        '20px 80px',
            }}>
              {/* Volume badge */}
              <span style={{
                background:     'var(--lime)',
                color:          'var(--ink)',
                fontFamily:     'var(--font-meta)',
                fontWeight:      700,
                fontSize:        10,
                letterSpacing:  '0.06em',
                textTransform:  'uppercase',
                padding:        '3px 12px',
                borderRadius:    6,
                marginBottom:    14,
                display:        'inline-block',
              }}>
                {featured.visibility === 'INTERNAL' ? 'Khusus Anggota' : 'Tulisan Terbaru'}
              </span>

              {/* Featured title */}
              <h1 style={{
                fontFamily:  'var(--font-display)',
                fontWeight:   800,
                fontSize:     36,
                lineHeight:   0.96,
                color:       'var(--ink)',
                margin:       0,
              }}>
                {featured.title}
              </h1>
            </div>
          </div>

          {/* Author / read / reactions row */}
          <div style={{
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            gap:             8,
            padding:        '10px 0 4px',
            fontFamily:     'var(--font-meta)',
            fontSize:        10.5,
            color:          'var(--ink-mute)',
          }}>
            <span>{featured.author.name}</span>
            <span style={{ color: 'var(--border)' }}>—</span>
            <span>{featured.readMinutes} mnt baca</span>
            <span style={{ color: 'var(--border)' }}>—</span>
            <span>{featured._count.reactions} reaksi</span>
          </div>
        </Link>
      )}

      {/* Hero skeleton */}
      {isLoading && (
        <div style={{ margin: '4px 13px 0' }}>
          <div className="skeleton-pulse" style={{ borderRadius: 24, height: 340, background: 'var(--paper-2)' }} />
          <div style={{ height: 14 }} />
        </div>
      )}

      {/* ── Story list ── */}
      <div style={{ padding: '14px 22px 0' }}>
        <div style={{
          display:        'flex',
          alignItems:     'baseline',
          justifyContent: 'space-between',
          marginBottom:    10,
        }}>
          <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 18, color: 'var(--ink)' }}>
            Lembaran Baru
          </span>
          <Link href="/explore" style={{
            textDecoration: 'none',
            fontFamily:     'var(--font-meta)',
            fontSize:        11,
            letterSpacing:  '0.05em',
            color:          'var(--pink)',
          }}>
            Semua →
          </Link>
        </div>

        {isLoading && [0, 1, 2].map(i => <StoryCardSkeleton key={i} index={i} />)}

        {stories.slice(1).map((s, i) => (
          <Link key={s.id} href={`/stories/${s.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
            <StoryCard story={s} index={i} />
          </Link>
        ))}

        {hasNextPage && (
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            style={{
              width:           '100%',
              padding:         '12px',
              marginTop:        16,
              background:      'transparent',
              border:          '1px solid var(--border)',
              borderRadius:     999,
              fontFamily:      'var(--font-meta)',
              fontSize:         11,
              letterSpacing:   '0.07em',
              textTransform:   'uppercase',
              cursor:          'pointer',
              color:           'var(--ink-mute)',
            }}
          >
            {isFetchingNextPage ? 'Memuat...' : 'Muat lebih banyak'}
          </button>
        )}
      </div>

      <TabBar />
    </div>
  )
}
