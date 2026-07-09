'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth'
import { useAuth }          from '../../lib/auth'
import { firebaseAuth }     from '../../lib/firebase'
import { useUpdateProfile, useAddBook } from '../../lib/queries/users'

const KECAMATAN = [
  'Jepara', 'Tahunan', 'Mlonggo', 'Bangsri', 'Kembang',
  'Keling', 'Donorojo', 'Pakis Aji', 'Batealit', 'Pecangaan',
  'Kalinyamatan', 'Welahan', 'Mayong', 'Nalumsari', 'Kedung', 'Karimunjawa',
]

const BUBBLES = [
  { word: 'Baca',  bg: 'var(--pink)',     fg: 'var(--ink)',   top: 20,  left: 20,  rot: -8,  anim: 'floaty 3.8s ease-in-out infinite' },
  { word: 'Tulis', bg: 'var(--lime)',     fg: 'var(--ink)',   top: 36,  right: 24, rot: 7,   anim: 'floaty2 4.2s ease-in-out infinite' },
  { word: 'Temu',  bg: 'var(--lavender)',fg: 'var(--ink)',   bottom: 64, left: 18, rot: -5,  anim: 'floaty 4.8s .8s ease-in-out infinite' },
  { word: 'Pulang',bg: 'var(--ink)',      fg: 'var(--paper)', bottom: 28, right: 22, rot: 6, anim: 'floaty2 3.6s .4s ease-in-out infinite' },
]

type Step = 'login' | 'kecamatan' | 'books'

export default function LoginPage() {
  const { user, loading, login } = useAuth()
  const router                   = useRouter()
  const updateProfile            = useUpdateProfile()
  const addBook                  = useAddBook()

  const [step, setStep]           = useState<Step>('login')
  const [kecamatan, setKecamatan] = useState('')
  const [bookInput, setBookInput] = useState('')
  const [books, setBooks]         = useState<string[]>([])
  const [saving, setSaving]       = useState(false)
  const [signingIn, setSigningIn] = useState(false)

  useEffect(() => {
    if (!loading && user) {
      if (!(user as any).kecamatan) setStep('kecamatan')
      else router.push('/')
    }
  }, [user, loading])

  async function handleSignIn() {
    if (signingIn) return
    setSigningIn(true)
    try {
      const result  = await signInWithPopup(firebaseAuth, new GoogleAuthProvider())
      const idToken = await result.user.getIdToken()
      await login(idToken)
      // useEffect will handle redirect or step change
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user') return
      if (err?.code === 'auth/popup-blocked') {
        alert('Pop-up diblokir browser. Izinkan pop-up untuk situs ini, lalu coba lagi.')
        return
      }
      console.error('Sign-in error', err)
    } finally {
      setSigningIn(false)
    }
  }

  async function handleKecamatanNext() {
    if (kecamatan) await updateProfile.mutateAsync({ kecamatan })
    setStep('books')
  }

  function addBookToList() {
    const t = bookInput.trim()
    if (t && !books.includes(t)) setBooks(prev => [...prev, t])
    setBookInput('')
  }

  async function handleBooksDone() {
    setSaving(true)
    try { await Promise.all(books.map(title => addBook.mutateAsync({ title }))) }
    finally { setSaving(false); router.push('/') }
  }

  /* ── Step: kecamatan ── */
  if (step === 'kecamatan') {
    return (
      <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 100 }}>
        <div style={{ padding: '28px 24px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <span style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-faint)', letterSpacing: '0.06em' }}>
              LANGKAH 1 DARI 2
            </span>
            <button
              onClick={() => setStep('books')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 12, color: 'var(--ink-mute)' }}
            >
              Lewati →
            </button>
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 30, lineHeight: 1.05, margin: '0 0 8px', color: 'var(--ink)' }}>
            Di mana kamu tinggal?
          </h1>
          <p style={{ margin: 0, fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 15, lineHeight: 1.55, color: 'var(--ink-soft)' }}>
            Agar kami tahu di mana mencarimu. Bisa diubah nanti.
          </p>
        </div>

        <div style={{ padding: '24px 24px 0' }}>
          <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-mute)', marginBottom: 14 }}>
            Kecamatanmu di Jepara
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {KECAMATAN.map(k => (
              <button key={k} onClick={() => setKecamatan(k)} style={{
                padding: '7px 14px', borderRadius: 999,
                border:     kecamatan === k ? '1.5px solid var(--pink)' : '1px solid var(--border)',
                background: kecamatan === k ? 'var(--pink)' : 'transparent',
                color:      kecamatan === k ? '#fff' : 'var(--ink-soft)',
                fontFamily: 'var(--font-meta)', fontSize: 11, cursor: 'pointer',
                transition: 'all .15s',
              }}>{k}</button>
            ))}
          </div>
        </div>

        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'var(--paper)', borderTop: '1px solid var(--border)', padding: '16px 24px 36px' }}>
          <button
            onClick={handleKecamatanNext}
            disabled={updateProfile.isPending}
            style={{ width: '100%', padding: '14px', background: 'var(--pink)', color: '#fff', border: 'none', borderRadius: 999, fontFamily: 'var(--font-meta)', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
          >
            {updateProfile.isPending ? 'Menyimpan...' : kecamatan ? 'Lanjutkan →' : 'Lewati →'}
          </button>
        </div>
      </div>
    )
  }

  /* ── Step: books ── */
  if (step === 'books') {
    return (
      <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingBottom: 100 }}>
        <div style={{ padding: '28px 24px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <span style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-faint)', letterSpacing: '0.06em' }}>
              LANGKAH 2 DARI 2
            </span>
            <button
              onClick={() => router.push('/')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 12, color: 'var(--ink-mute)' }}
            >
              Lewati →
            </button>
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 30, lineHeight: 1.05, margin: '0 0 8px', color: 'var(--ink)' }}>
            Buku apa yang sudah kamu baca?
          </h1>
          <p style={{ margin: 0, fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 15, lineHeight: 1.55, color: 'var(--ink-soft)' }}>
            Ceritakan bacaanmu. Opsional dan bisa ditambah kapan saja.
          </p>
        </div>

        <div style={{ padding: '24px 24px 0' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={bookInput}
              onChange={e => setBookInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addBookToList()}
              placeholder="Judul buku…"
              style={{ flex: 1, padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 12, background: 'var(--paper)', fontFamily: 'var(--font-meta)', fontSize: 13, color: 'var(--ink)', outline: 'none' }}
            />
            <button
              onClick={addBookToList}
              disabled={!bookInput.trim()}
              style={{ padding: '11px 16px', background: 'var(--ink)', color: 'var(--paper)', border: 'none', borderRadius: 12, fontFamily: 'var(--font-meta)', fontSize: 12, fontWeight: 700, cursor: 'pointer', opacity: !bookInput.trim() ? 0.4 : 1 }}
            >
              + Tambah
            </button>
          </div>

          {books.length > 0 && (
            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {books.map(b => (
                <div key={b} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 14px', border: '1px solid var(--border)', borderRadius: 12, background: 'var(--paper-2)' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--ink)' }}>{b}</span>
                  <button onClick={() => setBooks(prev => prev.filter(x => x !== b))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-faint)', fontSize: 18, lineHeight: 1, padding: 0 }}>×</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'var(--paper)', borderTop: '1px solid var(--border)', padding: '16px 24px 36px' }}>
          <button
            onClick={handleBooksDone}
            disabled={saving}
            style={{ width: '100%', padding: '14px', background: 'var(--pink)', color: '#fff', border: 'none', borderRadius: 999, fontFamily: 'var(--font-meta)', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
          >
            {saving ? 'Menyimpan...' : books.length > 0 ? 'Simpan & Masuk →' : 'Masuk →'}
          </button>
        </div>
      </div>
    )
  }

  /* ── Step: login (main) ── */
  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', display: 'flex', flexDirection: 'column' }}>

      {/* Bubble hero */}
      <div style={{
        position:     'relative',
        flex:          1,
        margin:       '16px 16px 0',
        borderRadius:  28,
        background:   'var(--paper-2)',
        minHeight:     300,
        overflow:     'hidden',
        display:      'flex',
        flexDirection:'column',
        alignItems:   'center',
        justifyContent:'center',
        textAlign:    'center',
        padding:      '24px 80px',
      }}>
        {/* Floating word bubbles */}
        {BUBBLES.map((b, i) => {
          const pos: React.CSSProperties = {}
          if ('top'    in b) pos.top    = b.top
          if ('bottom' in b) pos.bottom = b.bottom
          if ('left'   in b) pos.left   = b.left
          if ('right'  in b) pos.right  = b.right
          return (
            <span key={i} style={{
              position:       'absolute',
              ...pos,
              width:           62,
              height:          62,
              borderRadius:   '50%',
              background:      b.bg,
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              fontFamily:     'var(--font-display)',
              fontStyle:      'italic',
              fontSize:        13,
              color:           b.fg,
              transform:      `rotate(${b.rot}deg)`,
              animation:       b.anim,
              textAlign:      'center',
              padding:        '0 6px',
              lineHeight:      1.2,
            }}>
              {b.word}
            </span>
          )
        })}

        {/* Center content */}
        <div style={{ fontFamily: 'var(--font-brand)', fontSize: 12, letterSpacing: '-0.01em', color: 'var(--ink)', marginBottom: 16 }}>
          BOOK CLUB JEPARA
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 34, lineHeight: 1.05, color: 'var(--ink)', margin: '0 0 4px' }}>
          Ruang baca &{' '}
          <em>tulis</em>{' '}
          warga Jepara
        </h1>
      </div>

      {/* Sign-in panel */}
      <div style={{ padding: '28px 24px 44px' }}>
        <p style={{ margin: '0 0 24px', textAlign: 'center', fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-soft)' }}>
          Komunitas pembaca dan penulis di Jepara. Tulis cerita, bagi puisi, hadiri kopdar.
        </p>

        {/* Google sign-in pill */}
        <button
          type="button"
          onClick={handleSignIn}
          disabled={signingIn}
          style={{
            width:           '100%',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            gap:             10,
            padding:        '14px 24px',
            background:     'var(--ink)',
            color:          'var(--paper)',
            border:         'none',
            borderRadius:    999,
            fontFamily:     'var(--font-meta)',
            fontSize:        13,
            fontWeight:      700,
            cursor:          signingIn ? 'not-allowed' : 'pointer',
            opacity:         signingIn ? 0.65 : 1,
          }}
        >
          <GoogleSvg />
          {signingIn ? 'Memuat...' : 'Masuk dengan Google'}
        </button>

        {/* Browse without login */}
        <div style={{ marginTop: 18, textAlign: 'center' }}>
          <button
            onClick={() => router.push('/')}
            style={{
              background:      'none',
              border:          'none',
              cursor:          'pointer',
              fontFamily:      'var(--font-meta)',
              fontSize:         12,
              color:           'var(--ink-mute)',
              textDecoration:  'underline',
              textUnderlineOffset: 3,
            }}
          >
            Jelajahi tanpa masuk →
          </button>
        </div>

        <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--border)', textAlign: 'center', fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink-faint)' }}>
          Belum punya akun? Otomatis dibuat saat masuk.
        </div>
      </div>
    </div>
  )
}

function GoogleSvg() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}
