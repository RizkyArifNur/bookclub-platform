'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useQueryClient } from '@tanstack/react-query'
import { useMe, useMeStories, useMyBooks, useAddBook, useDeleteBook, useUpdateProfile, useUserShelf, userKeys } from '../../lib/queries/users'
import { useDeleteStory } from '../../lib/queries/stories'
import { useAuth } from '../../lib/auth'
import { useOnboarding } from '../../components/onboarding/OnboardingProvider'
import { Avatar }  from '../../components/ui/Avatar'
import { Rule }    from '../../components/ui/Rule'
import { TabBar }  from '../../components/ui/TabBar'
import { RequireAuth } from '../../components/guards/RequireAuth'
import { ProfileHeaderSkeleton, StoryListRowSkeleton } from '../../components/ui/skeletons'

const KECAMATAN = [
  'Jepara', 'Tahunan', 'Mlonggo', 'Bangsri', 'Kembang',
  'Keling', 'Donorojo', 'Pakis Aji', 'Batealit', 'Pecangaan',
  'Kalinyamatan', 'Welahan', 'Mayong', 'Nalumsari', 'Kedung', 'Karimunjawa',
]


export default function MePage() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const qc = useQueryClient()
  const { data: me, isLoading: meLoading } = useMe()
  const { data: stories = [], isLoading: storiesLoading } = useMeStories()
  const { data: books = [], isLoading: booksLoading } = useMyBooks()
  const { data: shelf, isLoading: shelfLoading } = useUserShelf(user?.id ?? '')

  const updateProfile = useUpdateProfile()
  const addBook       = useAddBook()
  const deleteBook    = useDeleteBook()
  const deleteStory   = useDeleteStory()
  const { openOnboarding } = useOnboarding()

  const [editingLocation, setEditingLocation] = useState(false)
  const [kecamatan, setKecamatan] = useState('')
  const [bookInput, setBookInput] = useState('')
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null)

  const profile    = (me as any) ?? user ?? {}
  const storyReads = shelf?.storyReads ?? []

  async function saveKecamatan() {
    if (kecamatan) {
      await updateProfile.mutateAsync({ kecamatan })
      // Immediately patch the cached me data so the display updates without waiting for refetch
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

      {/* ── Header ── */}
      {meLoading ? <ProfileHeaderSkeleton /> : (
        <div style={{ padding: '22px 22px 0', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <Avatar name={profile.name ?? user?.name} size={56} />
          <div style={{ flex: 1 }}>
            <div className="masthead" style={{ fontSize: 22, lineHeight: 1.1 }}>{profile.name ?? user?.name}</div>
            {profile.kecamatan && (
              <div className="smallcaps" style={{ marginTop: 4, color: 'var(--brick)' }}>{profile.kecamatan}, Jepara</div>
            )}
            <div style={{ display: 'flex', gap: 16, marginTop: 10, fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>
              <span>{profile._count?.stories ?? 0} cerita</span>
              <span>{profile._count?.bookReads ?? 0} buku dibaca</span>
              <Link href="/me/notifications" style={{ color: 'var(--brick)', textDecoration: 'none' }}>Notifikasi</Link>
            </div>
          </div>
        </div>
      )}

      <Rule thin style={{ margin: '18px 22px 0' }} />

      {/* ── Quick actions ── */}
      <div style={{ padding: '16px 22px 0', display: 'flex', gap: 8 }}>
        <Link href="/write" style={{ flex: 1, padding: '10px', background: 'var(--brick)', color: 'var(--paper-3)', textDecoration: 'none', textAlign: 'center', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          Tulis Baru
        </Link>
        <button onClick={openOnboarding} style={{ padding: '10px 16px', background: 'transparent', border: '0.5px solid var(--ink-mute)', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink-mute)' }}>
          Tur Aplikasi
        </button>
        <button onClick={() => { logout(); router.push('/login') }} style={{ padding: '10px 16px', background: 'transparent', border: '0.5px solid var(--ink-mute)', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink-mute)' }}>
          Keluar
        </button>
      </div>

      {/* ── Location ── */}
      <div style={{ padding: '24px 22px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
          <span className="smallcaps">Lokasi</span>
          <button
            onClick={() => { setEditingLocation(v => !v); setKecamatan('') }}
            className="smallcaps"
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 9, color: 'var(--brick)' }}
          >
            {editingLocation ? 'Batal' : profile.kecamatan ? 'Ubah' : '+ Tambah'}
          </button>
        </div>
        <Rule thin style={{ marginBottom: 12 }} />

        {!editingLocation && (
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: profile.kecamatan ? 'var(--ink)' : 'var(--ink-mute)', fontStyle: profile.kecamatan ? 'normal' : 'italic', margin: 0 }}>
            {profile.kecamatan ? `${profile.kecamatan}, Jepara` : 'Belum diisi.'}
          </p>
        )}

        {editingLocation && (
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {KECAMATAN.map(k => (
                <button key={k} onClick={() => setKecamatan(k)} style={{
                  padding: '6px 10px',
                  border: kecamatan === k ? '1px solid var(--brick)' : '0.5px solid var(--ink-mute)',
                  background: kecamatan === k ? 'var(--brick)' : 'transparent',
                  color: kecamatan === k ? 'var(--paper-3)' : 'var(--ink-soft)',
                  fontFamily: 'var(--font-meta)', fontSize: 10.5, cursor: 'pointer',
                }}>{k}</button>
              ))}
            </div>
            <button
              onClick={saveKecamatan}
              disabled={updateProfile.isPending}
              style={{ padding: '8px 20px', background: 'var(--ink)', color: 'var(--paper-3)', border: 'none', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer' }}
            >
              {updateProfile.isPending ? 'Menyimpan...' : kecamatan ? 'Simpan' : 'Lewati'}
            </button>
          </div>
        )}
      </div>

      {/* ── Books read ── */}
      <div style={{ padding: '24px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 10 }}>Buku Dibaca</div>
        <Rule thin style={{ marginBottom: 12 }} />

        {/* Add book input */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <input
            value={bookInput}
            onChange={e => setBookInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddBook()}
            placeholder="Tambah judul buku..."
            style={{ flex: 1, padding: '8px 10px', border: '0.5px solid var(--ink-mute)', background: 'var(--paper-3)', fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink)', outline: 'none' }}
          />
          <button
            onClick={handleAddBook}
            disabled={!bookInput.trim() || addBook.isPending}
            style={{ padding: '8px 12px', background: 'var(--ink)', color: 'var(--paper-3)', border: 'none', fontFamily: 'var(--font-meta)', fontSize: 10, cursor: 'pointer', opacity: !bookInput.trim() ? 0.4 : 1 }}
          >
            +
          </button>
        </div>

        {booksLoading && <StoryListRowSkeleton />}
        {!booksLoading && books.length === 0 && (
          <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)', fontSize: 14, margin: 0 }}>Belum ada buku.</p>
        )}
        {books.map((b: any) => (
          <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '0.5px solid var(--border)' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--ink)' }}>{b.title}</div>
              {b.author && (
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginTop: 2 }}>{b.author}</div>
              )}
            </div>
            <button
              onClick={() => deleteBook.mutate(b.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-mute)', fontSize: 16, padding: '0 4px', lineHeight: 1 }}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* ── Read history ── */}
      <div style={{ padding: '24px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 10 }}>Riwayat Baca</div>
        <Rule thin style={{ marginBottom: 12 }} />

        {shelfLoading && <StoryListRowSkeleton />}
        {!shelfLoading && storyReads.length === 0 && (
          <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)', fontSize: 14, margin: 0 }}>Belum ada riwayat.</p>
        )}
        {storyReads.map((r: any) => (
          <Link key={r.storyId} href={`/stories/${r.story.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
            <div style={{ padding: '8px 0', borderBottom: '0.5px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--ink)' }}>{r.story.title}</div>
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

      {/* ── My stories ── */}
      <div style={{ padding: '24px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 10 }}>Cerita Saya</div>
        <Rule thin style={{ marginBottom: 12 }} />

        {storiesLoading && <StoryListRowSkeleton />}
        {!storiesLoading && stories.length === 0 && (
          <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)', fontSize: 14 }}>Belum ada cerita.</p>
        )}
        {stories.map((s: any) => (
          <div key={s.id} style={{ padding: '10px 0', borderBottom: '0.5px solid var(--border)' }}>
            <Link href={`/stories/${s.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                <div className="masthead" style={{ fontSize: 15, lineHeight: 1.15 }}>{s.title}</div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  {s.visibility === 'INTERNAL' && (
                    <span style={{ fontFamily: 'var(--font-meta)', fontSize: 8, color: 'var(--ink-mute)' }}>◉ Anggota</span>
                  )}
                  {s.isAnonymous && (
                    <span style={{ fontFamily: 'var(--font-meta)', fontSize: 8, color: 'var(--ink-mute)' }}>Anonim</span>
                  )}
                  <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: s.status === 'PUBLISHED' ? 'var(--brick)' : 'var(--ink-mute)' }}>
                    {s.status === 'PUBLISHED' ? 'Terbit' : 'Draf'}
                  </span>
                </div>
              </div>
            </Link>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 4 }}>
              <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>
                {new Date(s.createdAt).toLocaleDateString('id-ID')} · {s._count?.reactions ?? 0} reaksi
              </div>
              {confirmingDeleteId === s.id ? (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>Yakin hapus?</span>
                  <button
                    onClick={() => deleteStory.mutate(s.id, {
                      onSuccess: () => {
                        qc.invalidateQueries({ queryKey: userKeys.meStories() })
                        setConfirmingDeleteId(null)
                      },
                      onError: () => setConfirmingDeleteId(null),
                    })}
                    disabled={deleteStory.isPending && deleteStory.variables === s.id}
                    className="smallcaps"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--brick)' }}
                  >
                    Ya, Hapus
                  </button>
                  <button
                    onClick={() => setConfirmingDeleteId(null)}
                    className="smallcaps"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <button
                    onClick={() => router.push(`/stories/${s.id}/edit`)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--brick)', letterSpacing: '0.04em' }}
                  >
                    ✎ Sunting
                  </button>
                  <button
                    onClick={() => setConfirmingDeleteId(s.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}
                  >
                    × Hapus
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <TabBar />
    </div>
    </RequireAuth>
  )
}
