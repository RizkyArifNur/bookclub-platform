// Klasik — Write / Compose screen

function KlasikCompose() {
  return (
    <div className="vibe-klasik" style={{
      width: '100%', minHeight: '100%', background: 'var(--paper)',
      paddingTop: 56, paddingBottom: 0,
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Top toolbar */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '10px 18px 8px',
      }}>
        <span className="smallcaps" style={{ fontSize: 10 }}>✕ Tutup</span>
        <span className="masthead" style={{ fontSize: 14, letterSpacing: '0.04em' }}>
          Bilik Tulis
        </span>
        <span className="smallcaps" style={{ color: 'var(--brick)', fontSize: 10 }}>
          Terbitkan
        </span>
      </div>
      <div className="rule-thin" style={{ margin: '0 18px' }} />

      {/* Status row */}
      <div style={{
        padding: '10px 18px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        fontFamily: 'var(--font-meta)', fontSize: 9.5,
        color: 'var(--ink-mute)', letterSpacing: '0.04em',
      }}>
        <span>● Draf · tersimpan otomatis</span>
        <span>342 kata · 2 mnt baca</span>
      </div>
      <div className="rule-thin" style={{ margin: '0 18px' }} />

      {/* Editor */}
      <div style={{ padding: '24px 22px 0', flex: 1 }}>
        {/* Category selector */}
        <div className="smallcaps" style={{ marginBottom: 8 }}>Kategori</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 22 }}>
          {[
            { t: 'Cerpen', active: true },
            { t: 'Memoar', active: true },
            { t: 'Puisi', active: false },
            { t: 'Esai', active: false },
            { t: 'Sejarah', active: false },
            { t: '+ tambah', active: false, ghost: true },
          ].map(c => (
            <div key={c.t} style={{
              padding: '5px 10px',
              background: c.active ? 'var(--ink)' : 'transparent',
              color: c.active ? 'var(--paper-3)' : 'var(--ink-mute)',
              border: c.active ? 'none' : `0.5px ${c.ghost ? 'dashed' : 'solid'} var(--ink-mute)`,
              fontFamily: 'var(--font-meta)', fontSize: 10,
              letterSpacing: '0.04em',
            }}>{c.t}</div>
          ))}
        </div>

        {/* Title input */}
        <div className="smallcaps" style={{ marginBottom: 6 }}>Judul</div>
        <div style={{
          fontFamily: 'var(--font-display)', fontSize: 28, lineHeight: 1.1,
          color: 'var(--ink)', borderBottom: '0.5px solid var(--ink)',
          paddingBottom: 8, marginBottom: 4,
        }}>Pengukir Terakhir di Tahunan<span style={{
          display: 'inline-block', width: 1.5, height: 24, background: 'var(--brick)',
          marginLeft: 2, verticalAlign: 'middle',
          animation: 'none',
        }}>|</span></div>
        <div style={{
          fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-faint)',
          marginBottom: 22, letterSpacing: '0.04em',
        }}>42 / 80 karakter</div>

        {/* Body */}
        <div className="smallcaps" style={{ marginBottom: 8 }}>Naskah</div>
        <div style={{
          fontFamily: 'var(--font-body)', fontSize: 15.5, lineHeight: 1.55,
          color: 'var(--ink-soft)', textAlign: 'justify', hyphens: 'auto',
        }}>
          <p style={{ margin: '0 0 12px' }}>
            <span style={{
              fontFamily: 'var(--font-display)', fontSize: 48, lineHeight: 0.85,
              float: 'left', padding: '5px 7px 0 0', color: 'var(--brick)',
            }}>K</span>
            ayu jati bicara lebih lambat dari manusia, kata Mbah Sukar di antara serutan kayu yang berserakan di lantai bengkelnya. Tapi ia tidak pernah berbohong. Aku duduk di bangku kecil di sudut bengkel, menunggu.
          </p>
          <p style={{ margin: '0 0 12px' }}>
            Sudah tiga puluh tahun Mbah Sukar mengukir di gang sempit ini, di tengah Tahunan yang sekarang penuh showroom raksasa. Tetangga-tetangganya yang dulu sama-sama mengukir kini menjadi pelayan toko atau pulang ke kampung halaman di gunung.
          </p>
        </div>

        {/* Formatting hint */}
        <div style={{
          marginTop: 14, padding: '8px 12px',
          border: '0.5px dashed var(--ink-mute)',
          fontFamily: 'var(--font-meta)', fontSize: 10,
          color: 'var(--ink-mute)', letterSpacing: '0.02em',
        }}>
          ※ Pilih kalimat untuk pratinjau sorotan yang bisa dikomentari pembaca.
        </div>
      </div>

      {/* Format toolbar above keyboard */}
      <div style={{
        background: 'var(--paper-2)',
        borderTop: '0.5px solid var(--border)',
        padding: '8px 16px',
        display: 'flex', gap: 14, alignItems: 'center',
        fontFamily: 'var(--font-display)', fontSize: 17,
        color: 'var(--ink-soft)',
      }}>
        <span style={{ fontWeight: 700 }}>B</span>
        <span style={{ fontStyle: 'italic' }}>I</span>
        <span style={{ textDecoration: 'underline' }}>U</span>
        <span style={{ borderLeft: '0.5px solid var(--ink-mute)', height: 16 }} />
        <span style={{ fontFamily: 'var(--font-meta)', fontSize: 11 }}>H₁</span>
        <span style={{ fontFamily: 'var(--font-meta)', fontSize: 11 }}>H₂</span>
        <span style={{ fontFamily: 'var(--font-meta)', fontSize: 12 }}>"</span>
        <span style={{ borderLeft: '0.5px solid var(--ink-mute)', height: 16 }} />
        <span style={{ fontFamily: 'var(--font-meta)', fontSize: 14 }}>—</span>
        <span style={{ fontFamily: 'var(--font-meta)', fontSize: 14, color: 'var(--brick)' }}>❦</span>
        <div style={{ flex: 1 }} />
        <span style={{
          fontFamily: 'var(--font-meta)', fontSize: 10,
          color: 'var(--ink-mute)', letterSpacing: '0.04em',
        }}>Pratinjau</span>
      </div>
    </div>
  );
}

Object.assign(window, { KlasikCompose });
