'use client'
import { use } from 'react'
import { useRouter } from 'next/navigation'
import { useUserProfile, useUserShelf } from '../../../lib/queries/users'
import { Avatar } from '../../../components/ui/Avatar'
import { Rule }   from '../../../components/ui/Rule'
import { TabBar } from '../../../components/ui/TabBar'
import { ProfileHeaderSkeleton, BookshelfGridSkeleton, StoryListRowSkeleton } from '../../../components/ui/skeletons'

export default function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }   = use(params)
  const router   = useRouter()
  const { data: profile, isLoading } = useUserProfile(id)
  const { data: shelf }   = useUserShelf(id)

  if (!profile) {
    return (
      <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88 }}>
        {isLoading && (
          <>
            <ProfileHeaderSkeleton />
            <div style={{ padding: '20px 22px 0' }}>
              <BookshelfGridSkeleton />
            </div>
            <div style={{ padding: '20px 22px 0' }}>
              <StoryListRowSkeleton />
              <StoryListRowSkeleton />
            </div>
          </>
        )}
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88 }}>
      <div style={{ display: 'flex', alignItems: 'center', padding: '12px 18px 8px' }}>
        <button onClick={() => router.back()} className="smallcaps" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink)' }}>
          ← Kembali
        </button>
      </div>
      <Rule thin style={{ margin: '0 18px' }} />

      {/* Profile header */}
      <div style={{ padding: '22px 22px 0', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <Avatar name={profile.name} size={56} />
        <div style={{ flex: 1 }}>
          <div className="masthead" style={{ fontSize: 22, lineHeight: 1.1 }}>{profile.name}</div>
          {profile.kecamatan && (
            <div className="smallcaps" style={{ marginTop: 4, color: 'var(--brick)' }}>{profile.kecamatan}, Jepara</div>
          )}
          {profile.bio && (
            <p style={{ margin: '8px 0 0', fontFamily: 'var(--font-body)', fontSize: 13.5, lineHeight: 1.5, color: 'var(--ink-soft)', fontStyle: 'italic' }}>{profile.bio}</p>
          )}
          <div style={{ display: 'flex', gap: 16, marginTop: 10, fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>
            <span>{profile._count?.stories ?? 0} cerita</span>
            <span>{profile._count?.bookReads ?? 0} buku dibaca</span>
          </div>
        </div>
      </div>

      <Rule thin style={{ margin: '18px 22px 0' }} />

      {/* Bookshelf */}
      <div style={{ padding: '16px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 12 }}>Rak Baca</div>
        {!shelf || shelf.length === 0 ? (
          <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)', fontSize: 14 }}>Rak baca masih kosong.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {shelf.map((book: any) => (
              <div key={book.id} style={{ background: 'var(--brick)', padding: '12px 10px', minHeight: 100, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 11, color: '#f5e9d8', lineHeight: 1.3 }}>{book.title}</div>
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'rgba(245,233,216,0.7)', marginTop: 4 }}>{book.author}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stories */}
      <div style={{ padding: '20px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 12 }}>Cerita</div>
        <Rule thin style={{ marginBottom: 12 }} />
        {(profile.stories ?? []).map((s: any) => (
          <div key={s.id} style={{ padding: '10px 0', borderBottom: '0.5px solid var(--border)' }}>
            <div className="masthead" style={{ fontSize: 16, lineHeight: 1.15 }}>{s.title}</div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)', marginTop: 4 }}>
              {new Date(s.createdAt).toLocaleDateString('id-ID')} &nbsp;·&nbsp; {s.status}
            </div>
          </div>
        ))}
      </div>

      <TabBar />
    </div>
  )
}
