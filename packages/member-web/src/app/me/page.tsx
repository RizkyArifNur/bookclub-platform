'use client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useMe } from '../../lib/queries/users'
import { useAuth } from '../../lib/auth'
import { Avatar } from '../../components/ui/Avatar'
import { Rule }   from '../../components/ui/Rule'
import { TabBar } from '../../components/ui/TabBar'
import { Fleuron } from '../../components/ui/Fleuron'

export const dynamic = 'force-static'

export default function MePage() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const { data: me } = useMe()

  if (!user) {
    return (
      <div style={{ minHeight: '100svh', background: 'var(--paper)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <Fleuron />
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)' }}>Silakan masuk dulu.</p>
        <button onClick={() => router.push('/login')} style={{ padding: '10px 24px', background: 'var(--brick)', color: 'var(--paper-3)', border: 'none', fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer' }}>
          Masuk
        </button>
      </div>
    )
  }

  const profile = me ?? user

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 88 }}>
      {/* Header */}
      <div style={{ padding: '22px 22px 0', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <Avatar name={profile.name ?? user.name} size={56} />
        <div style={{ flex: 1 }}>
          <div className="masthead" style={{ fontSize: 22, lineHeight: 1.1 }}>{profile.name ?? user.name}</div>
          {(profile as any).kecamatan && (
            <div className="smallcaps" style={{ marginTop: 4, color: 'var(--brick)' }}>{(profile as any).kecamatan}, Jepara</div>
          )}
          <div style={{ display: 'flex', gap: 16, marginTop: 10, fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>
            <span>{(me as any)?._count?.stories ?? 0} cerita</span>
            <span>{(me as any)?._count?.bookReads ?? 0} buku dibaca</span>
            <Link href="/me/notifications" style={{ color: 'var(--brick)', textDecoration: 'none' }}>Notifikasi</Link>
          </div>
        </div>
      </div>

      <Rule thin style={{ margin: '18px 22px 0' }} />

      {/* Quick actions */}
      <div style={{ padding: '16px 22px 0', display: 'flex', gap: 8 }}>
        <Link href="/write" style={{ flex: 1, padding: '10px', background: 'var(--brick)', color: 'var(--paper-3)', textDecoration: 'none', textAlign: 'center', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          Tulis Baru
        </Link>
        <button onClick={() => { logout(); router.push('/login') }} style={{ padding: '10px 16px', background: 'transparent', border: '0.5px solid var(--ink-mute)', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink-mute)' }}>
          Keluar
        </button>
      </div>

      {/* My stories */}
      <div style={{ padding: '20px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 10 }}>Cerita Saya</div>
        <Rule thin style={{ marginBottom: 12 }} />
        {((me as any)?.stories ?? []).map((s: any) => (
          <Link key={s.id} href={`/stories/${s.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
            <div style={{ padding: '10px 0', borderBottom: '0.5px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div className="masthead" style={{ fontSize: 15, lineHeight: 1.15 }}>{s.title}</div>
                <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: s.status === 'PUBLISHED' ? 'var(--brick)' : 'var(--ink-mute)' }}>
                  {s.status === 'PUBLISHED' ? 'Terbit' : 'Draf'}
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)', marginTop: 4 }}>
                {new Date(s.createdAt).toLocaleDateString('id-ID')}
              </div>
            </div>
          </Link>
        ))}
        {((me as any)?.stories ?? []).length === 0 && (
          <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)', fontSize: 14 }}>Belum ada cerita.</p>
        )}
      </div>

      <TabBar />
    </div>
  )
}
