'use client'
import Link from 'next/link'
import { useStoriesFeed } from '../lib/queries/stories'
import { Masthead }  from '../components/ui/Masthead'
import { Fleuron }   from '../components/ui/Fleuron'
import { Rule }      from '../components/ui/Rule'
import { TabBar }    from '../components/ui/TabBar'
import { StoryCard } from '../components/story/StoryCard'
import { FeaturedStorySkeleton, StoryCardSkeleton } from '../components/ui/skeletons'

export default function HomePage() {
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useStoriesFeed()
  const pages   = data?.pages ?? []
  const stories = pages.flatMap(p => p.stories)
  const featured = stories[0]

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingTop: 0, paddingBottom: 88 }}>
      <Masthead />
      {isLoading && <FeaturedStorySkeleton />}
      {!isLoading && featured && (
        <Link href={`/stories/${featured.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <div style={{ padding: '22px 22px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
              <span className="smallcaps" style={{ color: 'var(--brick)' }}>Tersaji Malam Ini</span>
              <span className="smallcaps">Cerita Pilihan</span>
            </div>
            <h1 className="masthead" style={{ margin: 0, fontSize: 24, lineHeight: 1.05, fontWeight: 400, color: 'var(--ink)' }}>
              {featured.title}
            </h1>
            <div className="smallcaps" style={{ marginTop: 8 }}>oleh {featured.author.name}</div>
            {featured.visibility === 'INTERNAL' && (
              <div className="smallcaps" style={{ marginTop: 2, fontSize: 9, color: 'var(--ink-mute)' }}>◉ Hanya anggota</div>
            )}
            <div style={{ display: 'flex', gap: 10, marginTop: 6, fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
              <span>{featured.readMinutes} mnt baca</span>
              <span>·</span>
              <span>{featured._count.reactions} reaksi</span>
            </div>
          </div>
        </Link>
      )}
      <div style={{ display: 'flex', justifyContent: 'center', padding: '24px 0 18px' }}>
        <Fleuron />
      </div>
      <div style={{ padding: '0 22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
          <span className="smallcaps" style={{ fontSize: 11 }}>Lembaran Baru</span>
        </div>
        <Rule thin style={{ marginBottom: 12 }} />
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
            style={{ width: '100%', padding: '12px', marginTop: 16, background: 'transparent', border: '0.5px solid var(--ink)', fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink)' }}
          >
            {isFetchingNextPage ? 'Memuat...' : 'Muat lebih banyak'}
          </button>
        )}
      </div>
      <TabBar />
    </div>
  )
}
