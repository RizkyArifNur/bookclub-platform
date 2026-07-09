'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useQueryClient } from '@tanstack/react-query'
import {
  useMe, useMeStories, useMyBooks, useAddBook,
  useDeleteBook, useUpdateProfile, useUserShelf, userKeys,
} from '../../lib/queries/users'
import { useDeleteStory } from '../../lib/queries/stories'
import { useAuth }        from '../../lib/auth'
import { useOnboarding }  from '../../components/onboarding/OnboardingProvider'
import { StoryBubble }    from '../../components/ui/Avatar'
import { TabBar }         from '../../components/ui/TabBar'
import { RequireAuth }    from '../../components/guards/RequireAuth'
import { StoryListRowSkeleton } from '../../components/ui/skeletons'
import { DeleteConfirmModal }   from '../../components/story/DeleteConfirmModal'

const KECAMATAN = [
  'Jepara', 'Tahunan', 'Mlonggo', 'Bangsri', 'Kembang',
  'Keling', 'Donorojo', 'Pakis Aji', 'Batealit', 'Pecangaan',
  'Kalinyamatan', 'Welahan', 'Mayong', 'Nalumsari', 'Kedung', 'Karimunjawa',
]

type ProfileTab = 'tulisan' | 'disimpan' | 'lencana'

export default function MePage() {
  const { user, logout }     = useAuth()
  const router               = useRouter()
  const qc                   = useQueryClient()
  const { data: me, isLoading: meLoading }               = useMe()
  const { data: stories = [], isLoading: storiesLoading } = useMeStories()
  const { data: books   = [], isLoading: booksLoading }   = useMyBooks()
  const { data: shelf,        isLoading: shelfLoading }   = useUserShelf(user?.id ?? '')

  const updateProfile    = useUpdateProfile()
  const addBook          = useAddBook()
  const deleteBook       = useDeleteBook()
  const deleteStory      = useDeleteStory()
  const { openOnboarding } = useOnboarding()

  const [activeTab,       setActiveTab]       = useState<ProfileTab>('tulisan')
  const [editingLocation, setEditingLocation] = useState(false)
  const [kecamatan,       setKecamatan]       = useState('')
  const [bookInput,       setBookInput]       = useState('')
  const [deletingStoryId, setDeletingStoryId] = useState<string | null>(null)
  const [showSettings,    setShowSettings]    = useState(false)

  const profile    = (me as any) ?? user ?? {}
  const storyReads = shelf?.storyReads ?? []
  const initials   = (profile.name ?? user?.name ?? '?')
    .split(' ')
    .map((w: string) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const joinDate = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
    : null

  const totalReactions = stories.reduce((acc: number, s: any) => acc + (s._count?.reactions ?? 0), 0)

  async function saveKecamatan() {
    if (kecamatan) {
      await updateProfile.mutateAsync({ kecamatan })
      qc.setQueryData(userKeys.me(), (old: any) => old ? { ...old, kecamatan } : old)
    }
    setEditingLocation(false)
    setKecamatan('')
  }

  async function handleAddBook() {
    const trimmed = bookInput.trim()
    if (!trimmed) return
    await addBook.mutateAsync({ title: trimmed })
    setBookInput('')
  }

  return (
    <RequireAuth>
      <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88 }}>

        {/* ── Profile header ── */}
        <div style={{ position: 'relative', paddingTop: 28, paddingBottom: 24, textAlign: 'center' }}>
          {/* Decorative circles */}
          <span style={{ position: 'absolute', top: 20, left: 20, width: 34, height: 34, borderRadius: '50%', background: 'var(--lime)', display: 'block', opacity: 0.7 }} />
          <span style={{ position: 'absolute', top: 14, right: 18, width: 28, height: 28, borderRadius: '50%', background: 'var(--lavender)', display: 'block', opacity: 0.7 }} />

          {/* Avatar circle */}
          <div style={{
            width:          84,
            height:         84,
            borderRadius:  '50%',
            background:    'var(--pink)',
            border:        '4px solid var(--ink)',
            display:       'flex',
            alignItems:    'center',
            justifyContent:'center',
            margin:        '0 auto 14px',
            fontFamily:    'var(--font-display)',
            fontWeight:     800,
            fontSize:       34,
            color:         '#fff',
          }}>
            {initials}
          </div>

          {/* Name */}
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, color: 'var(--ink)', lineHeight: 1.1 }}>
            {profile.name ?? user?.name}
          </div>

          {/* Handle + join date */}
          <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11.5, color: 'var(--ink-faint)', marginTop: 4 }}>
            {profile.kecamatan ? `${profile.kecamatan} — ` : ''}
            {joinDate ? `bergabung ${joinDate}` : ''}
          </div>

          {/* Bio / quote */}
          {profile.bio && (
            <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 13.5, color: 'var(--ink-soft)', margin: '10px auto 0', maxWidth: 260, lineHeight: 1.5 }}>
              "{profile.bio}"
            </p>
          )}
        </div>

        {/* ── Stats grid ── */}
        <div style={{ margin: '0 18px 22px', background: '#fff', borderRadius: 18, padding: '16px 0', display: 'flex', boxShadow: '0 2px 12px rgba(20,20,20,.07)' }}>
          {[
            { label: 'Tulisan',   value: profile._count?.stories ?? stories.length },
            { label: 'Apresiasi', value: totalReactions },
            { label: 'Buku',      value: profile._count?.bookReads ?? books.length },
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

        {/* ── Quick actions ── */}
        <div style={{ padding: '0 18px 20px', display: 'flex', gap: 8 }}>
          <Link href="/write" style={{
            flex:           1,
            padding:       '10px',
            background:    'var(--pink)',
            color:         '#fff',
            textDecoration: 'none',
            textAlign:     'center',
            borderRadius:   999,
            fontFamily:    'var(--font-meta)',
            fontSize:       11,
            fontWeight:     700,
          }}>
            Tulis Baru
          </Link>
          <button onClick={openOnboarding} style={{ padding: '10px 14px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 999, fontFamily: 'var(--font-meta)', fontSize: 11, cursor: 'pointer', color: 'var(--ink-mute)' }}>
            Tur
          </button>
          <button onClick={() => { logout(); router.push('/login') }} style={{ padding: '10px 14px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 999, fontFamily: 'var(--font-meta)', fontSize: 11, cursor: 'pointer', color: 'var(--ink-mute)' }}>
            Keluar
          </button>
        </div>

        {/* ── Tab bar ── */}
        <div style={{ display: 'flex', padding: '0 18px', borderBottom: '1px solid var(--border)' }}>
          {(['tulisan', 'disimpan', 'lencana'] as const).map(tab => (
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
              textTransform: 'capitalize',
            }}>
              {tab === 'tulisan' ? 'Tulisan' : tab === 'disimpan' ? 'Disimpan' : 'Lencana'}
            </button>
          ))}
        </div>

        {/* ── Tab: Tulisan ── */}
        {activeTab === 'tulisan' && (
          <div style={{ padding: '16px 18px 0' }}>
            {storiesLoading && <StoryListRowSkeleton />}
            {!storiesLoading && stories.length === 0 && (
              <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', color: 'var(--ink-mute)', fontSize: 14, margin: 0 }}>Belum ada cerita.</p>
            )}
            {stories.map((s: any) => (
              <div key={s.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <StoryBubble title={s.title} size={38} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Link href={`/stories/${s.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14.5, lineHeight: 1.15, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {s.title}
                      </div>
                    </Link>
                    <div style={{ display: 'flex', gap: 8, marginTop: 3, alignItems: 'center' }}>
                      <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-faint)' }}>
                        {new Date(s.createdAt).toLocaleDateString('id-ID')} · {s._count?.reactions ?? 0} reaksi
                      </span>
                      <span style={{
                        fontFamily:  'var(--font-meta)',
                        fontSize:     9,
                        fontWeight:   700,
                        color:        s.status === 'PUBLISHED' ? 'var(--pink)' : 'var(--ink-mute)',
                      }}>
                        {s.status === 'PUBLISHED' ? 'Terbit' : 'Draf'}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                    <button
                      onClick={() => router.push(`/stories/${s.id}/edit`)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px 8px', fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--pink)', fontWeight: 600 }}
                    >
                      Sunting
                    </button>
                    <button
                      onClick={() => setDeletingStoryId(s.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px 8px', fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Location section */}
            <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 16, color: 'var(--ink)' }}>Lokasi</span>
                <button
                  onClick={() => { setEditingLocation(v => !v); setKecamatan('') }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--pink)', fontWeight: 600 }}
                >
                  {editingLocation ? 'Batal' : profile.kecamatan ? 'Ubah' : '+ Tambah'}
                </button>
              </div>

              {!editingLocation && (
                <p style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: profile.kecamatan ? 'var(--ink)' : 'var(--ink-mute)', fontStyle: profile.kecamatan ? 'normal' : 'italic', margin: 0 }}>
                  {profile.kecamatan ? `${profile.kecamatan}, Jepara` : 'Belum diisi.'}
                </p>
              )}

              {editingLocation && (
                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                    {KECAMATAN.map(k => (
                      <button key={k} onClick={() => setKecamatan(k)} style={{
                        padding:     '6px 10px',
                        borderRadius: 999,
                        border:       kecamatan === k ? '1.5px solid var(--pink)' : '1px solid var(--border)',
                        background:   kecamatan === k ? 'var(--pink)' : 'transparent',
                        color:        kecamatan === k ? '#fff' : 'var(--ink-soft)',
                        fontFamily:  'var(--font-meta)',
                        fontSize:     10.5,
                        cursor:      'pointer',
                      }}>{k}</button>
                    ))}
                  </div>
                  <button
                    onClick={saveKecamatan}
                    disabled={updateProfile.isPending}
                    style={{ padding: '8px 20px', background: 'var(--ink)', color: 'var(--paper)', border: 'none', borderRadius: 999, fontFamily: 'var(--font-meta)', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                  >
                    {updateProfile.isPending ? 'Menyimpan...' : kecamatan ? 'Simpan' : 'Lewati'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Tab: Disimpan ── */}
        {activeTab === 'disimpan' && (
          <div style={{ padding: '16px 18px 0' }}>
            {/* Books read section */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 16, color: 'var(--ink)', marginBottom: 12 }}>Buku Dibaca</div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <input
                  value={bookInput}
                  onChange={e => setBookInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddBook()}
                  placeholder="Tambah judul buku…"
                  style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 10, background: 'var(--paper)', fontFamily: 'var(--font-meta)', fontSize: 12, color: 'var(--ink)', outline: 'none' }}
                />
                <button
                  onClick={handleAddBook}
                  disabled={!bookInput.trim() || addBook.isPending}
                  style={{ padding: '8px 12px', background: 'var(--ink)', color: 'var(--paper)', border: 'none', borderRadius: 10, fontFamily: 'var(--font-meta)', fontSize: 11, fontWeight: 700, cursor: 'pointer', opacity: !bookInput.trim() ? 0.4 : 1 }}
                >
                  +
                </button>
              </div>
              {booksLoading && <StoryListRowSkeleton />}
              {!booksLoading && books.length === 0 && (
                <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', color: 'var(--ink-mute)', fontSize: 14, margin: 0 }}>Belum ada buku.</p>
              )}
              {books.map((b: any) => (
                <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--ink)' }}>{b.title}</div>
                    {b.author && <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginTop: 2 }}>{b.author}</div>}
                  </div>
                  <button onClick={() => deleteBook.mutate(b.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-mute)', fontSize: 18, padding: '0 4px', lineHeight: 1 }}>×</button>
                </div>
              ))}
            </div>

            {/* Read history */}
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 16, color: 'var(--ink)', marginBottom: 12 }}>Riwayat Baca</div>
              {shelfLoading && <StoryListRowSkeleton />}
              {!shelfLoading && storyReads.length === 0 && (
                <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', color: 'var(--ink-mute)', fontSize: 14, margin: 0 }}>Belum ada riwayat.</p>
              )}
              {storyReads.map((r: any) => (
                <Link key={r.storyId} href={`/stories/${r.story.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                  <div style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--ink)' }}>{r.story.title}</div>
                      <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)', whiteSpace: 'nowrap', marginLeft: 8 }}>
                        {new Date(r.readAt).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                    <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-mute)', marginTop: 2 }}>
                      {r.story.author?.name} · {r.story.readMinutes} mnt
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* ── Tab: Lencana ── */}
        {activeTab === 'lencana' && (
          <div style={{ padding: '40px 18px 0', textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 40, color: 'var(--border)', marginBottom: 12 }}>◎</div>
            <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 14, color: 'var(--ink-mute)', margin: 0 }}>
              Fitur lencana segera hadir.
            </p>
          </div>
        )}

        {deletingStoryId && (
          <DeleteConfirmModal
            storyTitle={stories.find((s: any) => s.id === deletingStoryId)?.title ?? ''}
            onClose={() => setDeletingStoryId(null)}
            onConfirm={() => deleteStory.mutate(deletingStoryId, {
              onSuccess: () => {
                qc.invalidateQueries({ queryKey: userKeys.meStories() })
                setDeletingStoryId(null)
              },
              onError: () => setDeletingStoryId(null),
            })}
            isPending={deleteStory.isPending}
          />
        )}

        <TabBar />
      </div>
    </RequireAuth>
  )
}
