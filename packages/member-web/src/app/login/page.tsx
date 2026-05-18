'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Fleuron }      from '../../components/ui/Fleuron'
import { Rule }         from '../../components/ui/Rule'
import { GoogleSignIn } from '../../components/auth/GoogleSignIn'
import { useAuth }      from '../../lib/auth'
import { useUpdateProfile } from '../../lib/queries/users'

const KECAMATAN = [
  'Jepara', 'Tahunan', 'Mlonggo', 'Bangsri', 'Kembang',
  'Keling', 'Donorojo', 'Pakis Aji', 'Batealit', 'Pecangaan',
  'Kalinyamatan', 'Welahan', 'Mayong', 'Nalumsari', 'Kedung', 'Karimunjawa',
]

export default function LoginPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const updateProfile = useUpdateProfile()
  const [kecamatan, setKecamatan] = useState('')
  const [step, setStep] = useState<'login' | 'setup'>('login')

  useEffect(() => {
    if (!loading && user) {
      if ((user as any).kecamatan) router.push('/')
      else setStep('setup')
    }
  }, [user, loading])

  async function handleSetupDone() {
    if (!kecamatan) return
    await updateProfile.mutateAsync({ kecamatan })
    router.push('/')
  }

  if (step === 'setup') {
    return (
      <div style={{ minHeight: '100svh', background: 'var(--paper)', padding: '56px 0 110px' }}>
        <div style={{ padding: '14px 22px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="smallcaps">Bab Satu</span>
            <span className="smallcaps">Langkah 2 dari 2</span>
          </div>
          <Rule thin style={{ marginTop: 4 }} />
          <h1 className="masthead" style={{ margin: '20px 0 4px', fontSize: 30, lineHeight: 1.05 }}>
            Lengkapi catatan diri
          </h1>
          <p style={{ margin: 0, fontFamily: 'var(--font-body)', fontSize: 14.5, lineHeight: 1.5, color: 'var(--ink-soft)', fontStyle: 'italic' }}>
            Agar kami tahu di mana mencarimu.
          </p>
        </div>
        <div style={{ padding: '24px 22px 0' }}>
          <div className="smallcaps" style={{ marginBottom: 12 }}>Kecamatanmu di Jepara</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {KECAMATAN.map(k => (
              <button key={k} onClick={() => setKecamatan(k)} style={{
                padding:    '6px 10px',
                border:     kecamatan === k ? '1px solid var(--brick)' : '0.5px solid var(--ink-mute)',
                background: kecamatan === k ? 'var(--brick)' : 'transparent',
                color:      kecamatan === k ? 'var(--paper-3)' : 'var(--ink-soft)',
                fontFamily: 'var(--font-meta)', fontSize: 10.5, cursor: 'pointer',
              }}>{k}</button>
            ))}
          </div>
        </div>
        <div style={{
          position: 'fixed', bottom: 0, left: 0, right: 0,
          background: 'var(--paper)', borderTop: '0.5px solid var(--ink)',
          padding: '14px 22px 28px', display: 'flex', gap: 10,
        }}>
          <button
            onClick={handleSetupDone}
            disabled={!kecamatan || updateProfile.isPending}
            style={{
              flex: 1, padding: '12px 16px', background: 'var(--brick)',
              color: 'var(--paper-3)', border: 'none',
              fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.08em',
              textTransform: 'uppercase', opacity: !kecamatan ? 0.5 : 1, cursor: 'pointer',
            }}
          >
            {updateProfile.isPending ? 'Menyimpan...' : 'Lanjutkan →'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '20px 24px 0' }}>
        <Rule style={{ marginBottom: 6 }} />
        <div className="masthead" style={{ fontSize: 52, lineHeight: 1, textAlign: 'center', letterSpacing: '0.01em' }}>
          Pustaka
        </div>
        <div className="smallcaps" style={{ textAlign: 'center', marginTop: 6 }}>
          Bookclub &nbsp;·&nbsp; Jepara
        </div>
        <Rule style={{ marginTop: 8 }} />
        <Rule thin style={{ marginTop: 2 }} />
      </div>
      <div style={{ flex: 1, padding: '40px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 80, color: 'var(--brick)', lineHeight: 0.5, display: 'block', height: 28 }}>"</span>
          <p style={{ margin: '0 auto', maxWidth: 280, fontFamily: 'var(--font-display)', fontSize: 24, lineHeight: 1.25, color: 'var(--ink)', textWrap: 'balance' as any }}>
            Membaca adalah cara terhalus untuk pulang ke rumah seseorang yang belum pernah kau kunjungi.
          </p>
          <div className="smallcaps" style={{ marginTop: 16, color: 'var(--brick)' }}>
            — Anggota Pustaka, Tahunan
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', margin: '36px 0 24px' }}>
          <Fleuron />
        </div>
        <p style={{ margin: '0 auto', textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: 14.5, lineHeight: 1.5, color: 'var(--ink-soft)', fontStyle: 'italic', maxWidth: 280 }}>
          Komunitas pembaca dan penulis di Jepara. Tulis cerita, bagi puisi, hadiri kopdar.
        </p>
      </div>
      <div style={{ padding: '0 24px 36px' }}>
        <Rule thin style={{ marginBottom: 22 }} />
        <GoogleSignIn />
        <div style={{ marginTop: 14, textAlign: 'center', fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', letterSpacing: '0.04em' }}>
          Belum punya akun? Otomatis dibuat saat masuk.
        </div>
        <div style={{ marginTop: 24, paddingTop: 16, borderTop: '0.5px solid var(--border)', textAlign: 'center' }}>
          <div className="smallcaps" style={{ fontSize: 9 }}>Dengan masuk kamu menyetujui Etika Komunitas</div>
        </div>
      </div>
    </div>
  )
}
