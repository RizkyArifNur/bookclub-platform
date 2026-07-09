'use client'
import { use, useState } from 'react'
import { useRouter }     from 'next/navigation'
import { useUserProfile, useUserShelf } from '../../../lib/queries/users'
import { StoryBubble }   from '../../../components/ui/Avatar'
import { TabBar }        from '../../../components/ui/TabBar'
import { ProfileHeaderSkeleton, BookshelfGridSkeleton, StoryListRowSkeleton } from '../../../components/ui/skeletons'
import Link from 'next/link'

type ProfileTab = 'tulisan' | 'rak'

export default function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }  = use(params)
  const router  = useRouter()
  const { data: profile, isLoading } = useUserProfile(id)
  const { data: shelf   }            = useUserShelf(id)
  const [activeTab, setActiveTab]    = useState<ProfileTab>('tulisan')

  const initials = profile?.name
    ? profile.name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  const joinDate = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
    : null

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

  const books = Array.isArray(shelf) ? shelf : (shelf?.books ?? [])

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88 }}>

      {/* Back button */}
      <div style={{ padding: '12px 22px 8px', borderBottom: '1px solid var(--border)' }}>
        <button
          onClick={() => router.back()}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)', display: 'flex', alignItems: 'center', gap: 4, padding: 0 }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M15 5l-7 7 7 7"/></svg>
          Kembali
        </button>
      </div>

      {/* ── Profile header ── */}
      <div style={{ position: 'relative', paddingTop: 28, paddingBottom: 24, textAlign: 'center' }}>
        {/* Decorative circles */}
        <span style={{ position: 'absolute', top: 20, left: 20, width: 34, height: 34, borderRadius: '50%', background: 'var(--lime)', display: 'block', opacity: 0.6 }} />
        <span style={{ position: 'absolute', top: 14, right: 18, width: 28, height: 28, borderRadius: '50%', background: 'var(--lavender)', display: 'block', opacity: 0.6 }} />

        {/* Avatar */}
        <div style={{
          width:          84,
          height:         84,
          borderRadius:  '50%',
          background:    'var(--lavender)',
          border:        '4px solid var(--ink)',
          display:       'flex',
          alignItems:    'center',
          justifyContent:'center',
          margin:        '0 auto 14px',
          fontFamily:    'var(--font-display)',
          fontWeight:     800,
          fontSize:       34,
          color:         'var(--ink)',
        }}>
          {initials}
        </div>

        {/* Name */}
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, color: 'var(--ink)', lineHeight: 1.1 }}>
          {profile.name}
        </div>

        {/* Handle + location + join */}
        <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11.5, color: 'var(--ink-faint)', marginTop: 4 }}>
          {profile.kecamatan ? `${profile.kecamatan}, Jepara` : ''}
          {profile.kecamatan && joinDate ? ' — ' : ''}
          {joinDate ? `bergabung ${joinDate}` : ''}
        </div>

        {/* Bio */}
        {profile.bio && (
          <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 13.5, color: 'var(--ink-soft)', margin: '10px auto 0', maxWidth: 260, lineHeight: 1.5 }}>
            "{profile.bio}"
          </p>
        )}
      </div>

      {/* ── Stats grid ── */}
      <div style={{ margin: '0 18px 22px', background: '#fff', borderRadius: 18, padding: '16px 0', display: 'flex', boxShadow: '0 2px 12px rgba(20,20,20,.07)' }}>
        {[
          { label: 'Tulisan',    value: profile._count?.stories ?? (profile.stories ?? []).length },
          { label: 'Buku Dibaca', value: profile._count?.bookReads ?? books.length },
          { label: 'Apresiasi',  value: (profile.stories ?? []).reduce((a: number, s: any) => a + (s._count?.reactions ?? 0), 0) },
        ].map((stat, i) => (
          <div key={stat.label} style={{ flex: 1, textAlign: 'center', borderLeft: i === 0 ? 'none' : '1px solid var(--border)' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: 'var(--ink)', lineHeight: 1 }}>
              {stat.value}
            </div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginTop: 4, letterSpacing: '0.04em' }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* ── Tab bar ── */}
      <div style={{ display: 'flex', padding: '0 18px', borderBottom: '1px solid var(--border)' }}>
        {(['tulisan', 'rak'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            flex:        1,
            padding:    '10px 0',
            background: 'none',
            border:     'none',
            borderBottom: activeTab === tab ? '2px solid var(--pink)' : '2px solid transparent',
            fontFamily: 'var(--font-meta)',
            fontSize:    11.5,
            fontWeight:  activeTab === tab ? 700 : 400,
            color:       activeTab === tab ? 'var(--ink)' : 'var(--ink-mute)',
            cursor:     'pointer',
          }}>
            {tab === 'tulisan' ? 'Tulisan' : 'Rak Baca'}
          </button>
        ))}
      </div>

      {/* ── Tab: Tulisan ── */}
      {activeTab === 'tulisan' && (
        <div style={{ padding: '16px 18px 0' }}>
          {(profile.stories ?? []).length === 0 && (
            <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', color: 'var(--ink-mute)', fontSize: 14, margin: 0 }}>
              Belum ada cerita yang terbit.
            </p>
          )}
          {(profile.stories ?? []).map((s: any) => (
            <Link key={s.id} href={`/stories/${s.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <StoryBubble title={s.title} size={38} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14.5, lineHeight: 1.15, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {s.title}
                  </div>
                  <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-faint)', marginTop: 3 }}>
                    {new Date(s.createdAt).toLocaleDateString('id-ID')} · {s._count?.reactions ?? 0} reaksi
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* ── Tab: Rak Baca ── */}
      {activeTab === 'rak' && (
        <div style={{ padding: '16px 18px 0' }}>
          {books.length === 0 && (
            <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', color: 'var(--ink-mute)', fontSize: 14, margin: 0 }}>
              Rak baca masih kosong.
            </p>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {books.map((book: any) => (
              <div key={book.id} style={{
                background:    'var(--ink)',
                padding:      '12px 10px',
                minHeight:     100,
                borderRadius:  8,
                display:      'flex',
                flexDirection:'column',
                justifyContent:'flex-end',
              }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 11, color: 'var(--paper)', lineHeight: 1.3 }}>
                  {book.title}
                </div>
                {book.author && (
                  <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'rgba(241,239,233,0.6)', marginTop: 4 }}>{book.author}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <TabBar />
    </div>
  )
}
