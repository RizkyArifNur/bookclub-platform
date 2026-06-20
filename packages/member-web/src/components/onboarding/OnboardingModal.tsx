'use client'
import { useState } from 'react'
import { useUpdateProfile, useAddBook, useMarkOnboarded } from '../../lib/queries/users'

const KECAMATAN = [
  'Jepara', 'Tahunan', 'Mlonggo', 'Bangsri', 'Kembang',
  'Keling', 'Donorojo', 'Pakis Aji', 'Batealit', 'Pecangaan',
  'Kalinyamatan', 'Welahan', 'Mayong', 'Nalumsari', 'Kedung', 'Karimunjawa',
]

const TOTAL_STEPS = 5

const FEATURES = [
  { label: 'Baca',  desc: 'Temukan cerita, puisi, dan esai dari anggota komunitas.' },
  { label: 'Tulis', desc: 'Bagikan karya tulismu — cerpen, puisi, atau esai.' },
  { label: 'Acara', desc: 'Ikuti pertemuan dan kegiatan komunitas Bookclub Jepara.' },
]

interface OnboardingModalProps {
  onClose: () => void
}

export function OnboardingModal({ onClose }: OnboardingModalProps) {
  const [step,       setStep]       = useState(0)
  const [kecamatan,  setKecamatan]  = useState('')
  const [bio,        setBio]        = useState('')
  const [book,       setBook]       = useState('')

  const updateProfile = useUpdateProfile()
  const addBook       = useAddBook()
  const markOnboarded = useMarkOnboarded()

  const isPending = updateProfile.isPending || addBook.isPending || markOnboarded.isPending

  async function handleClose() {
    await markOnboarded.mutateAsync().catch(() => {})
    onClose()
  }

  async function handleNext() {
    if (step === 1 && kecamatan) {
      await updateProfile.mutateAsync({ kecamatan }).catch(() => {})
    }
    if (step === 2 && bio.trim()) {
      await updateProfile.mutateAsync({ bio }).catch(() => {})
    }
    if (step === 3 && book.trim()) {
      await addBook.mutateAsync({ title: book.trim() }).catch(() => {})
    }
    if (step === 4) {
      await handleClose()
      return
    }
    setStep(s => s + 1)
  }

  const primaryLabel = isPending ? 'Menyimpan...' : step === 0 ? 'Mulai' : step === 4 ? 'Selesai' : 'Lanjut'

  return (
    <div
      onClick={handleClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 300,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '0 22px',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 360,
          background: 'var(--paper)', border: '0.5px solid var(--ink)',
          padding: '28px 24px 24px',
          position: 'relative',
        }}
      >
        {/* Close button */}
        <button
          onClick={handleClose}
          style={{
            position: 'absolute', top: 12, right: 14,
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 18, color: 'var(--ink-mute)', lineHeight: 1, padding: '0 4px',
          }}
        >×</button>

        {/* Step content */}
        {step === 0 && <StepWelcome />}
        {step === 1 && <StepKecamatan kecamatan={kecamatan} setKecamatan={setKecamatan} />}
        {step === 2 && <StepBio bio={bio} setBio={setBio} />}
        {step === 3 && <StepBook book={book} setBook={setBook} />}
        {step === 4 && <StepFeatures />}

        {/* Navigation */}
        <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            onClick={handleNext}
            disabled={isPending}
            style={{
              width: '100%', padding: '11px',
              background: 'var(--ink)', color: 'var(--paper-3)', border: 'none',
              fontFamily: 'var(--font-meta)', fontSize: 11,
              letterSpacing: '0.08em', textTransform: 'uppercase',
              cursor: isPending ? 'default' : 'pointer',
              opacity: isPending ? 0.6 : 1,
            }}
          >
            {primaryLabel}
          </button>
          {step >= 1 && step <= 3 && (
            <button
              onClick={() => setStep(s => s + 1)}
              disabled={isPending}
              style={{
                background: 'none', border: 'none', cursor: isPending ? 'default' : 'pointer',
                fontFamily: 'var(--font-meta)', fontSize: 10,
                letterSpacing: '0.06em', textTransform: 'uppercase',
                color: 'var(--ink-mute)', padding: '4px',
                opacity: isPending ? 0.4 : 1,
              }}
            >
              Lewati
            </button>
          )}
        </div>

        {/* Progress dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 20 }}>
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div
              key={i}
              style={{
                width: 6, height: 6, borderRadius: '50%',
                background: i === step ? 'var(--ink)' : 'var(--border)',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function StepWelcome() {
  return (
    <div>
      <div className="masthead" style={{ fontSize: 24, lineHeight: 1.1, marginBottom: 14 }}>
        Selamat datang di Bookclub Jepara.
      </div>
      <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 15, color: 'var(--ink-soft)', lineHeight: 1.5, margin: 0 }}>
        Komunitas baca-tulis Jepara. Temukan cerita, bagikan karya, dan ikuti acara komunitas bersama.
      </p>
    </div>
  )
}

function StepKecamatan({ kecamatan, setKecamatan }: { kecamatan: string; setKecamatan: (k: string) => void }) {
  return (
    <div>
      <div className="masthead" style={{ fontSize: 18, lineHeight: 1.1, marginBottom: 6 }}>Lokasi</div>
      <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-mute)', margin: '0 0 16px', fontStyle: 'italic' }}>
        Dari kecamatan mana kamu?
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {KECAMATAN.map(k => (
          <button
            key={k}
            onClick={() => setKecamatan(kecamatan === k ? '' : k)}
            style={{
              padding: '6px 10px',
              background: kecamatan === k ? 'var(--ink)' : 'transparent',
              color: kecamatan === k ? 'var(--paper-3)' : 'var(--ink-soft)',
              border: `0.5px solid ${kecamatan === k ? 'var(--ink)' : 'var(--ink-mute)'}`,
              fontFamily: 'var(--font-meta)', fontSize: 10, cursor: 'pointer',
            }}
          >{k}</button>
        ))}
      </div>
    </div>
  )
}

function StepBio({ bio, setBio }: { bio: string; setBio: (b: string) => void }) {
  return (
    <div>
      <div className="masthead" style={{ fontSize: 18, lineHeight: 1.1, marginBottom: 6 }}>Tentang Kamu</div>
      <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-mute)', margin: '0 0 16px', fontStyle: 'italic' }}>
        Ceritakan sedikit tentang dirimu.
      </p>
      <textarea
        value={bio}
        onChange={e => setBio(e.target.value)}
        maxLength={300}
        rows={4}
        placeholder="Saya suka membaca cerita..."
        style={{
          width: '100%', background: 'var(--paper)',
          border: '0.5px solid var(--ink-mute)',
          padding: '8px 10px', fontFamily: 'var(--font-body)',
          fontSize: 14, color: 'var(--ink)', resize: 'none',
          boxSizing: 'border-box', outline: 'none',
        }}
      />
      <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)', textAlign: 'right', marginTop: 4 }}>
        {bio.length}/300
      </div>
    </div>
  )
}

function StepBook({ book, setBook }: { book: string; setBook: (b: string) => void }) {
  return (
    <div>
      <div className="masthead" style={{ fontSize: 18, lineHeight: 1.1, marginBottom: 6 }}>Buku Favorit</div>
      <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-mute)', margin: '0 0 16px', fontStyle: 'italic' }}>
        Buku apa yang sedang kamu baca?
      </p>
      <input
        type="text"
        value={book}
        onChange={e => setBook(e.target.value)}
        maxLength={200}
        placeholder="Judul buku..."
        style={{
          width: '100%', background: 'var(--paper)',
          border: '0.5px solid var(--ink-mute)',
          padding: '8px 10px', fontFamily: 'var(--font-body)',
          fontSize: 14, color: 'var(--ink)', boxSizing: 'border-box', outline: 'none',
        }}
      />
    </div>
  )
}

function StepFeatures() {
  return (
    <div>
      <div className="masthead" style={{ fontSize: 18, lineHeight: 1.1, marginBottom: 20 }}>
        Kamu siap.
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {FEATURES.map(f => (
          <div key={f.label} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <span className="smallcaps" style={{ minWidth: 44, color: 'var(--brick)', fontSize: 10, letterSpacing: '0.08em', paddingTop: 2 }}>
              {f.label}
            </span>
            <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 13, color: 'var(--ink-soft)', margin: 0, lineHeight: 1.5 }}>
              {f.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
