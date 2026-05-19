// Klasik — Onboarding flow: login + profile setup

function GoogleLogo({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC04"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

// ─────────────────────────── LOGIN ───────────────────────────
function KlasikLogin() {
  return (
    <div className="vibe-klasik" style={{
      width: '100%', minHeight: '100%', background: 'var(--paper)',
      paddingTop: 56, paddingBottom: 0,
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Top masthead */}
      <div style={{ padding: '20px 24px 0' }}>
        <div className="rule" style={{ marginBottom: 6 }} />
        <div className="masthead" style={{
          fontSize: 52, lineHeight: 1, textAlign: 'center', letterSpacing: '0.01em',
        }}>Pustaka</div>
        <div className="smallcaps" style={{ textAlign: 'center', marginTop: 6 }}>
          Bookclub &nbsp;·&nbsp; Jepara
        </div>
        <div className="rule" style={{ marginTop: 8 }} />
        <div className="rule-thin" style={{ marginTop: 2 }} />
      </div>

      {/* Hero quote */}
      <div style={{
        flex: 1, padding: '40px 28px',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
      }}>
        <div style={{ textAlign: 'center' }}>
          <span style={{
            fontFamily: 'var(--font-display)', fontSize: 80, color: 'var(--brick)',
            lineHeight: 0.5, display: 'block', height: 28,
          }}>"</span>
          <p style={{
            margin: '0 auto', maxWidth: 280,
            fontFamily: 'var(--font-display)', fontSize: 24, lineHeight: 1.25,
            color: 'var(--ink)', fontWeight: 400, textWrap: 'balance',
          }}>
            Membaca adalah cara terhalus untuk pulang ke rumah seseorang yang belum pernah kau kunjungi.
          </p>
          <div className="smallcaps" style={{ marginTop: 16, color: 'var(--brick)' }}>
            — Anggota Pustaka, Tahunan
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', margin: '36px 0 24px' }}>
          <Fleuron />
        </div>

        <p style={{
          margin: 0, textAlign: 'center', fontFamily: 'var(--font-body)',
          fontSize: 14.5, lineHeight: 1.5, color: 'var(--ink-soft)',
          fontStyle: 'italic', maxWidth: 280, marginLeft: 'auto', marginRight: 'auto',
        }}>
          Komunitas pembaca dan penulis di Jepara. Tulis cerita, bagi puisi, hadiri kopdar di kedai-kedai sekitar Pantai Kartini.
        </p>
      </div>

      {/* Login block */}
      <div style={{ padding: '0 24px 36px' }}>
        <div className="rule-thin" style={{ marginBottom: 22 }} />

        <button style={{
          width: '100%', padding: '14px 18px',
          background: 'var(--ink)', color: 'var(--paper-3)',
          border: 'none', borderRadius: 4, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
          fontFamily: 'var(--font-meta)', fontSize: 12, letterSpacing: '0.08em',
          textTransform: 'uppercase', fontWeight: 500,
        }}>
          <GoogleLogo size={18} />
          <span>Masuk dengan Google</span>
        </button>

        <div style={{
          marginTop: 14, textAlign: 'center',
          fontFamily: 'var(--font-meta)', fontSize: 10,
          color: 'var(--ink-mute)', letterSpacing: '0.04em',
        }}>
          Belum punya akun? Otomatis dibuat saat masuk.
        </div>

        <div style={{
          marginTop: 24, paddingTop: 16, borderTop: '0.5px solid var(--border)',
          textAlign: 'center',
        }}>
          <div className="smallcaps" style={{ fontSize: 9 }}>
            Dengan masuk kamu menyetujui Etika Komunitas
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────── PROFILE SETUP ───────────────────────────
function KlasikProfileSetup() {
  const kecamatan = [
    'Jepara', 'Tahunan', 'Mlonggo', 'Bangsri', 'Kembang',
    'Keling', 'Donorojo', 'Pakis Aji', 'Batealit', 'Pecangaan',
    'Kalinyamatan', 'Welahan', 'Mayong', 'Nalumsari', 'Kedung',
    'Karimunjawa',
  ];
  const booksRead = [
    { t: 'Bumi Manusia', a: 'Pramoedya', selected: true },
    { t: 'Cantik Itu Luka', a: 'Eka Kurniawan', selected: true },
    { t: 'Laut Bercerita', a: 'Leila S. Chudori', selected: true },
    { t: 'Para Priyayi', a: 'Umar Kayam', selected: false },
    { t: 'Saman', a: 'Ayu Utami', selected: true },
    { t: 'Habis Gelap Terbitlah Terang', a: 'R.A. Kartini', selected: true },
    { t: 'Perahu Kertas', a: 'Dee Lestari', selected: false },
    { t: 'Negeri 5 Menara', a: 'A. Fuadi', selected: false },
  ];

  return (
    <div className="vibe-klasik" style={{
      width: '100%', minHeight: '100%', background: 'var(--paper)',
      paddingTop: 56, paddingBottom: 110,
    }}>
      {/* Header */}
      <div style={{ padding: '14px 22px 0' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        }}>
          <span className="smallcaps">Bab Satu</span>
          <span className="smallcaps">2 dari 3</span>
        </div>
        <div className="rule-thin" style={{ marginTop: 4 }} />
        <h1 className="masthead" style={{
          margin: '20px 0 4px', fontSize: 30, lineHeight: 1.05,
          textWrap: 'balance',
        }}>Lengkapi catatan diri</h1>
        <p style={{
          margin: 0, fontFamily: 'var(--font-body)', fontSize: 14.5,
          lineHeight: 1.5, color: 'var(--ink-soft)', fontStyle: 'italic',
        }}>
          Agar kami tahu di mana mencarimu, dan apa yang sudah pernah kau baca.
        </p>
      </div>

      {/* Avatar + name */}
      <div style={{ padding: '24px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 10 }}>Nama tampilan</div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <Avatar name="Tiyas Aria" size={56} />
          <div style={{
            flex: 1, borderBottom: '1px solid var(--ink)', paddingBottom: 6,
          }}>
            <span style={{
              fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--ink)',
            }}>Tiyas Aria</span>
            <div style={{
              fontFamily: 'var(--font-meta)', fontSize: 9.5,
              color: 'var(--ink-mute)', marginTop: 2,
            }}>tarial23@gmail.com · dari Google</div>
          </div>
        </div>
      </div>

      {/* Location picker */}
      <div style={{ padding: '24px 22px 0' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          marginBottom: 12,
        }}>
          <span className="smallcaps">Kecamatan di Jepara</span>
          <span className="smallcaps" style={{ color: 'var(--brick)' }}>?</span>
        </div>
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: 6,
        }}>
          {kecamatan.map(k => (
            <div key={k} style={{
              padding: '6px 10px',
              border: k === 'Mlonggo' ? '1px solid var(--brick)' : '0.5px solid var(--ink-mute)',
              background: k === 'Mlonggo' ? 'var(--brick)' : 'transparent',
              color: k === 'Mlonggo' ? 'var(--paper-3)' : 'var(--ink-soft)',
              fontFamily: 'var(--font-meta)', fontSize: 10.5,
              letterSpacing: '0.02em',
            }}>{k}</div>
          ))}
        </div>
        <p style={{
          margin: '10px 0 0', fontFamily: 'var(--font-body)', fontSize: 12,
          lineHeight: 1.4, color: 'var(--ink-mute)', fontStyle: 'italic',
        }}>
          Kami pakai ini untuk menentukan lokasi kopdar yang paling ramah.
        </p>
      </div>

      {/* Books read */}
      <div style={{ padding: '28px 22px 0' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          marginBottom: 12,
        }}>
          <span className="smallcaps">Buku yang sudah dibaca</span>
          <span className="smallcaps" style={{ color: 'var(--brick)' }}>+ tambah</span>
        </div>
        <div className="rule-thin" />
        {booksRead.map((b, i) => (
          <div key={b.t} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '12px 0',
            borderTop: i === 0 ? 'none' : '0.5px solid var(--border)',
          }}>
            <div style={{
              width: 18, height: 18, borderRadius: 2,
              border: '1px solid var(--ink)',
              background: b.selected ? 'var(--ink)' : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              {b.selected && (
                <svg width="12" height="12" viewBox="0 0 12 12">
                  <path d="M2 6l3 3 5-7" stroke="#f5e9d8" strokeWidth="1.5" fill="none" />
                </svg>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--ink)',
                lineHeight: 1.1,
              }}>{b.t}</div>
              <div style={{
                fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--ink-mute)',
                fontStyle: 'italic', marginTop: 2,
              }}>oleh {b.a}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom action bar */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        background: 'var(--paper)', borderTop: '0.5px solid var(--ink)',
        padding: '14px 22px 28px',
        display: 'flex', gap: 10, alignItems: 'center',
      }}>
        <button style={{
          flex: 0, padding: '12px 16px', background: 'transparent',
          border: '0.5px solid var(--ink)', borderRadius: 0,
          fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.06em',
          textTransform: 'uppercase', color: 'var(--ink)',
        }}>← Kembali</button>
        <button style={{
          flex: 1, padding: '12px 16px', background: 'var(--brick)',
          color: 'var(--paper-3)', border: 'none', borderRadius: 0,
          fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.08em',
          textTransform: 'uppercase', fontWeight: 500,
        }}>Lanjutkan →</button>
      </div>
    </div>
  );
}

Object.assign(window, { KlasikLogin, KlasikProfileSetup });
