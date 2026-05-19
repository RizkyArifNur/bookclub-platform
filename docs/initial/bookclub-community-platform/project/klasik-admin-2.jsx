// Klasik Admin — moderation list + moderation detail + Jepara map

// ─────────────────────────── MODERATION LIST ───────────────────────────
function AdminModeration() {
  const items = [
    {
      title: 'Catatan dari Belakang Pasar Bulu', author: 'Anonim',
      flags: 4, when: '32 mnt', kind: 'Dilaporkan',
      excerpt: 'Aku tidak akan menyebut nama, tapi semua orang Jepara tahu siapa yang punya gudang itu...',
      reasons: ['Pencemaran nama', 'Doxxing'], priority: 'Tinggi',
    },
    {
      title: 'Komentar di "Surat dari Pantai Bandengan"', author: 'Wira Anggara',
      flags: 1, when: '1 jam', kind: 'Dilaporkan',
      excerpt: '"Komentar ini menyinggung pekerjaan saudara penulis..."',
      reasons: ['Ujaran kebencian'], priority: 'Sedang',
    },
    {
      title: 'Malam Tanpa Bulan di Karimunjawa', author: 'Ratna Galuh',
      flags: 1, when: '2 jam', kind: 'Auto-deteksi',
      excerpt: 'Sistem mendeteksi kemiripan dengan postingan 6 bulan lalu — kemungkinan reupload.',
      reasons: ['Duplikat'], priority: 'Rendah',
    },
    {
      title: 'Hujan di Tahunan, 1998', author: 'Tiyas Aria',
      flags: 0, when: '5 jam', kind: 'Ditinjau Ulang',
      excerpt: 'Disetujui setelah ditegur ringan — paragraf 4 telah disunting penulis.',
      reasons: ['Selesai'], priority: 'Rendah', resolved: true,
    },
  ];

  const priColor = (p) => ({ 'Tinggi': 'var(--brick)', 'Sedang': '#a85c2a', 'Rendah': 'var(--ink-mute)' }[p]);

  return (
    <AdminShell active="cerita" breadcrumb="Pengelolaan · Cerita · Antrean Moderasi"
      action={
        <div style={{
          padding: '7px 14px', border: '0.5px solid var(--ink)',
          fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}>↻ Refresh antrean</div>
      }
    >
      <div style={{ marginBottom: 20 }}>
        <div style={{
          display: 'flex', alignItems: 'baseline', gap: 14,
        }}>
          <div>
            <div className="smallcaps" style={{ marginBottom: 4, color: 'var(--brick)' }}>4 menunggu</div>
            <h1 className="masthead" style={{ margin: 0, fontSize: 32 }}>Antrean Moderasi</h1>
          </div>
          <p style={{
            margin: 0, paddingLeft: 18, borderLeft: '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-body)', fontSize: 13.5, fontStyle: 'italic',
            color: 'var(--ink-soft)', maxWidth: 380,
          }}>Tinjau dengan teliti. Tindakan ini akan tercatat permanen di Catatan Admin dan dapat dilihat oleh anggota.</p>
        </div>
      </div>

      {/* Filter row */}
      <div style={{
        display: 'flex', gap: 8, marginBottom: 14, alignItems: 'center',
      }}>
        {['Semua · 12', 'Dilaporkan · 8', 'Auto-deteksi · 3', 'Selesai · 47'].map((t, i) => (
          <div key={t} style={{
            padding: '6px 12px',
            background: i === 0 ? 'var(--ink)' : 'transparent',
            color: i === 0 ? 'var(--paper-3)' : 'var(--ink-soft)',
            border: i === 0 ? 'none' : '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 10,
          }}>{t}</div>
        ))}
        <div style={{ flex: 1 }} />
        <span className="smallcaps" style={{ fontSize: 9 }}>Urutkan: Prioritas tertinggi ↓</span>
      </div>

      {/* Items */}
      <div style={{
        background: 'var(--paper-2)', border: '0.5px solid var(--ink)',
      }}>
        {items.map((it, i) => (
          <div key={i} style={{
            padding: '18px 22px',
            display: 'grid',
            gridTemplateColumns: '40px 1fr auto',
            gap: 18, alignItems: 'flex-start',
            borderBottom: i === items.length - 1 ? 'none' : '0.5px solid var(--border)',
            opacity: it.resolved ? 0.55 : 1,
            background: it.priority === 'Tinggi' && !it.resolved ? 'rgba(139,58,42,0.04)' : 'transparent',
          }}>
            {/* flag count */}
            <div style={{ textAlign: 'center' }}>
              <div className="masthead" style={{
                fontSize: 28, lineHeight: 1, color: priColor(it.priority),
              }}>{it.flags}</div>
              <div className="smallcaps" style={{ fontSize: 8, marginTop: 4 }}>lapor</div>
            </div>

            {/* content */}
            <div style={{ minWidth: 0 }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap',
              }}>
                <span className="smallcaps" style={{
                  fontSize: 9, color: priColor(it.priority),
                }}>{it.kind} · prioritas {it.priority}</span>
                <span style={{
                  fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-faint)',
                }}>· {it.when} lalu</span>
              </div>
              <div className="masthead" style={{
                fontSize: 18, lineHeight: 1.15, color: 'var(--ink)',
              }}>{it.title}</div>
              <div className="smallcaps" style={{ marginTop: 3 }}>oleh {it.author}</div>
              <p style={{
                margin: '8px 0 8px', fontFamily: 'var(--font-body)', fontSize: 13.5,
                lineHeight: 1.45, color: 'var(--ink-soft)', fontStyle: 'italic',
              }}>"{it.excerpt}"</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {it.reasons.map(r => (
                  <span key={r} style={{
                    padding: '3px 8px', border: `0.5px solid ${priColor(it.priority)}`,
                    color: priColor(it.priority),
                    fontFamily: 'var(--font-meta)', fontSize: 9.5,
                    letterSpacing: '0.02em',
                  }}>{r}</span>
                ))}
              </div>
            </div>

            {/* actions */}
            {!it.resolved ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 130 }}>
                <div style={{
                  padding: '7px 12px', background: 'var(--brick)', color: 'var(--paper-3)',
                  fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.04em',
                  textTransform: 'uppercase', textAlign: 'center',
                }}>Tinjau →</div>
                <div style={{
                  padding: '7px 12px', border: '0.5px solid var(--ink-mute)',
                  fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.04em',
                  textTransform: 'uppercase', textAlign: 'center',
                  color: 'var(--ink-soft)',
                }}>Sembunyikan</div>
                <div style={{
                  padding: '5px 12px',
                  fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.04em',
                  textTransform: 'uppercase', textAlign: 'center',
                  color: 'var(--ink-mute)',
                }}>Tidak Apa-apa</div>
              </div>
            ) : (
              <div className="smallcaps" style={{
                fontSize: 9, alignSelf: 'center', color: 'var(--ink-mute)',
              }}>✓ Selesai</div>
            )}
          </div>
        ))}
      </div>
    </AdminShell>
  );
}

// ─────────────────────────── MODERATION DETAIL ───────────────────────────
function AdminModerationDetail() {
  return (
    <AdminShell active="cerita" breadcrumb="Pengelolaan · Cerita · Antrean · Catatan dari Belakang Pasar Bulu"
      action={
        <div style={{ display: 'flex', gap: 6 }}>
          <div style={{
            padding: '7px 12px', border: '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase', color: 'var(--ink-soft)',
          }}>← Antrean</div>
          <div style={{
            padding: '7px 12px', border: '0.5px solid var(--ink)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}>Tidak Melanggar</div>
          <div style={{
            padding: '7px 12px', background: '#a85c2a', color: 'var(--paper-3)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}>Sembunyikan + Tegur</div>
          <div style={{
            padding: '7px 14px', background: 'var(--brick)', color: 'var(--paper-3)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}>⚠ Hapus + Banned</div>
        </div>
      }
    >
      <div style={{
        display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 28, alignItems: 'flex-start',
      }}>
        {/* Story preview */}
        <div style={{
          background: 'var(--paper-2)', border: '0.5px solid var(--ink)', padding: '32px 36px',
        }}>
          <div className="smallcaps" style={{ color: 'var(--brick)', marginBottom: 8 }}>
            ⚠ Dilaporkan · 4 pelaporan · Prioritas Tinggi
          </div>
          <h1 className="masthead" style={{
            margin: 0, fontSize: 32, lineHeight: 1.1, textWrap: 'balance',
          }}>Catatan dari Belakang Pasar Bulu</h1>
          <div style={{
            marginTop: 10, display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <Avatar name="Anonim" size={26} />
            <span className="smallcaps">oleh Anonim · 4 hari lalu</span>
          </div>

          <div style={{ marginTop: 22 }}>
            <div className="rule-thin" />
            <p style={{
              marginTop: 16, fontFamily: 'var(--font-body)', fontSize: 15,
              lineHeight: 1.55, color: 'var(--ink-soft)', textAlign: 'justify',
            }}>
              <span style={{
                fontFamily: 'var(--font-display)', fontSize: 48, lineHeight: 0.85,
                float: 'left', padding: '5px 7px 0 0', color: 'var(--brick)',
              }}>A</span>
              ku tidak akan menyebut nama, tapi semua orang Jepara tahu siapa yang punya gudang itu. Gudang yang lampunya tidak pernah mati. Yang muatannya tidak pernah jelas. Kalau kalian pernah lewat Jalan Bulu setelah jam sembilan malam, kalian tahu maksudku.
            </p>
            <p style={{
              fontFamily: 'var(--font-body)', fontSize: 15, lineHeight: 1.55,
              color: 'var(--ink-soft)', textAlign: 'justify', marginBottom: 12,
            }}>
              Aku tinggal di belakangnya. Tiga rumah dari pintu masuk. Selama lima tahun aku mencatat siapa saja yang masuk — tidak banyak. Tapi yang masuk selalu sama. Mobil hitam, plat ganjil...
            </p>
            <p style={{
              fontFamily: 'var(--font-body)', fontSize: 15, lineHeight: 1.55,
              color: 'var(--ink-soft)', fontStyle: 'italic', textAlign: 'center',
            }}>[bagian dipotong · 1.240 kata lainnya]</p>
          </div>
        </div>

        {/* Reports panel */}
        <div>
          <h2 className="masthead" style={{ margin: 0, fontSize: 18, marginBottom: 8 }}>Laporan Pembaca</h2>
          <div className="rule" />
          {[
            { who: 'Bayu Pramudita', reason: 'Pencemaran nama baik', detail: 'Penulis menuduh seseorang tanpa bukti.', when: '2 jam' },
            { who: 'Ratna Galuh', reason: 'Doxxing tidak langsung', detail: 'Lokasi cukup spesifik untuk identifikasi pribadi.', when: '3 jam' },
            { who: 'Adi Nugroho', reason: 'Pencemaran nama baik', detail: '', when: '5 jam' },
            { who: 'Anonim', reason: 'Konten berbahaya', detail: 'Bisa memicu konflik di Jepara.', when: '6 jam' },
          ].map((r, i) => (
            <div key={i} style={{
              padding: '12px 0', borderBottom: '0.5px solid var(--border)',
            }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
              }}>
                <span style={{
                  fontFamily: 'var(--font-display)', fontSize: 13.5, color: 'var(--ink)',
                }}>{r.who}</span>
                <span style={{
                  fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-faint)',
                }}>{r.when}</span>
              </div>
              <div className="smallcaps" style={{ marginTop: 3, fontSize: 9, color: 'var(--brick)' }}>{r.reason}</div>
              {r.detail && (
                <div style={{
                  marginTop: 4, fontFamily: 'var(--font-body)', fontSize: 12,
                  color: 'var(--ink-mute)', fontStyle: 'italic',
                }}>"{r.detail}"</div>
              )}
            </div>
          ))}

          {/* AI flag */}
          <h2 className="masthead" style={{ margin: '24px 0 8px', fontSize: 18 }}>Pemeriksaan Otomatis</h2>
          <div className="rule" />
          <div style={{ padding: '12px 0', borderBottom: '0.5px solid var(--border)' }}>
            <div className="smallcaps" style={{ color: 'var(--brick)' }}>⚠ Bahasa berisiko · skor 0.78</div>
            <div style={{
              marginTop: 4, fontFamily: 'var(--font-body)', fontSize: 12.5,
              color: 'var(--ink-soft)',
            }}>Frasa "semua orang Jepara tahu" dan deskripsi lokasi spesifik memenuhi pola identifikasi pribadi.</div>
          </div>

          {/* Admin note */}
          <h2 className="masthead" style={{ margin: '24px 0 8px', fontSize: 18 }}>Catatan untuk Pengguna</h2>
          <div className="rule" />
          <div style={{
            marginTop: 10, padding: '10px 12px',
            border: '0.5px solid var(--ink)', background: 'var(--paper-2)',
            fontFamily: 'var(--font-body)', fontSize: 13,
            color: 'var(--ink-soft)', minHeight: 60, fontStyle: 'italic',
          }}>Tuliskan alasan tindakan, untuk dikirim ke penulis...</div>
        </div>
      </div>
    </AdminShell>
  );
}

// ─────────────────────────── JEPARA MAP + HEATMAP ───────────────────────────
function JeparaMap() {
  // Stylized Jepara mainland + Karimunjawa, with heat dots at kecamatan.
  // Coords are abstract within viewBox 0 0 800 600.
  const kecamatan = [
    { name: 'Karimunjawa', x: 92,  y: 90,  count: 18,  islands: true },
    { name: 'Donorojo',    x: 270, y: 130, count: 24 },
    { name: 'Keling',      x: 330, y: 145, count: 31 },
    { name: 'Kembang',     x: 395, y: 175, count: 42 },
    { name: 'Bangsri',     x: 410, y: 230, count: 68 },
    { name: 'Mlonggo',     x: 380, y: 290, count: 142, hot: true },
    { name: 'Pakis Aji',   x: 460, y: 290, count: 39 },
    { name: 'Jepara',      x: 320, y: 350, count: 218, hot: true, hottest: true },
    { name: 'Tahunan',     x: 360, y: 405, count: 187, hot: true },
    { name: 'Batealit',    x: 430, y: 415, count: 56 },
    { name: 'Kedung',      x: 285, y: 460, count: 33 },
    { name: 'Pecangaan',   x: 365, y: 470, count: 92, hot: true },
    { name: 'Kalinyamatan',x: 430, y: 500, count: 41 },
    { name: 'Welahan',     x: 395, y: 540, count: 28 },
    { name: 'Mayong',      x: 500, y: 490, count: 54 },
    { name: 'Nalumsari',   x: 555, y: 535, count: 37 },
  ];

  const dotSize = (n) => Math.min(28, 6 + Math.sqrt(n) * 1.6);

  return (
    <svg viewBox="0 0 800 600" style={{ width: '100%', height: '100%', display: 'block' }}
      preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="heat-hot" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8b3a2a" stopOpacity="0.55"/>
          <stop offset="60%" stopColor="#c9582e" stopOpacity="0.15"/>
          <stop offset="100%" stopColor="#c9582e" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="heat-warm" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#a98b3d" stopOpacity="0.35"/>
          <stop offset="100%" stopColor="#a98b3d" stopOpacity="0"/>
        </radialGradient>
        <pattern id="sea" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 14 q5 -3 10 0 t10 0" stroke="#3a5a72" strokeWidth="0.4" fill="none" opacity="0.35"/>
        </pattern>
      </defs>

      {/* Sea background */}
      <rect width="800" height="600" fill="#eee3d0"/>
      <rect width="800" height="600" fill="url(#sea)"/>

      {/* Karimunjawa islands */}
      <g opacity="0.95">
        <path d="M80 70 q12 -16 36 -10 q22 0 30 18 q4 16 -12 26 q-22 8 -42 -4 q-20 -10 -12 -30 z"
          fill="#f5f1ea" stroke="#1f1611" strokeWidth="0.6"/>
        <circle cx="140" cy="60" r="6" fill="#f5f1ea" stroke="#1f1611" strokeWidth="0.5"/>
        <circle cx="68" cy="110" r="4" fill="#f5f1ea" stroke="#1f1611" strokeWidth="0.5"/>
        <circle cx="160" cy="105" r="5" fill="#f5f1ea" stroke="#1f1611" strokeWidth="0.5"/>
        <text x="92" y="155" fontFamily="JetBrains Mono, monospace" fontSize="9"
          letterSpacing="1" fill="#1f1611" opacity="0.7">KARIMUNJAWA</text>
      </g>

      {/* Mainland Jepara (stylized outline) */}
      <path d="
        M 250 110
        Q 230 130 240 160
        L 245 200
        Q 260 230 290 240
        Q 320 240 350 250
        Q 390 252 430 240
        Q 470 235 490 260
        Q 500 290 480 320
        Q 470 360 480 400
        Q 490 440 510 470
        Q 540 510 560 540
        L 545 570
        Q 500 580 450 575
        Q 400 560 360 555
        Q 320 540 300 510
        Q 280 480 270 450
        Q 260 410 270 380
        Q 280 340 270 310
        Q 260 280 250 250
        Q 240 220 245 190
        Q 250 150 260 130
        Z
      "
        fill="#f5f1ea" stroke="#1f1611" strokeWidth="0.8"/>

      {/* District borders (light dashed inner lines) */}
      <g stroke="#1f1611" strokeWidth="0.4" strokeDasharray="2,3" fill="none" opacity="0.35">
        <path d="M 245 170 Q 320 175 410 170" />
        <path d="M 250 230 Q 320 235 460 235" />
        <path d="M 270 280 Q 350 285 500 285" />
        <path d="M 280 340 Q 360 345 500 345" />
        <path d="M 280 400 Q 360 405 510 405" />
        <path d="M 285 460 Q 365 465 530 465" />
        <path d="M 295 510 Q 360 515 535 515" />
        <path d="M 360 200 L 360 530" />
        <path d="M 430 200 L 460 530" />
      </g>

      {/* Heat blobs */}
      {kecamatan.filter(k => !k.islands).map((k, i) => (
        <circle key={'h'+i} cx={k.x} cy={k.y} r={k.hottest ? 130 : k.hot ? 90 : 60}
          fill={k.hot ? 'url(#heat-hot)' : 'url(#heat-warm)'}/>
      ))}

      {/* Kecamatan dots */}
      {kecamatan.map((k, i) => (
        <g key={k.name}>
          <circle cx={k.x} cy={k.y} r={dotSize(k.count) + 1.5} fill="#f5f1ea"/>
          <circle cx={k.x} cy={k.y} r={dotSize(k.count)}
            fill={k.hot ? '#8b3a2a' : '#1f1611'}
            opacity={k.hot ? 1 : 0.85}/>
          <circle cx={k.x} cy={k.y} r={dotSize(k.count) * 0.35}
            fill={k.hot ? '#f5e9d8' : '#f5f1ea'}/>
        </g>
      ))}

      {/* Labels */}
      {kecamatan.map((k) => (
        <text key={'l'+k.name} x={k.x + dotSize(k.count) + 4} y={k.y + 3}
          fontFamily="EB Garamond, Georgia, serif"
          fontSize={k.hot ? 13 : 11}
          fontWeight={k.hot ? 500 : 400}
          fill={k.hot ? '#1f1611' : '#3a2e25'}>
          {k.name} <tspan fontFamily="JetBrains Mono, monospace" fontSize="9"
            fill="#6b5d52">· {k.count}</tspan>
        </text>
      ))}

      {/* Compass + scale */}
      <g transform="translate(720,520)">
        <circle r="22" fill="none" stroke="#1f1611" strokeWidth="0.5"/>
        <path d="M 0 -18 L 5 0 L 0 18 L -5 0 Z" fill="#1f1611"/>
        <text y="-26" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9"
          fill="#1f1611" letterSpacing="1">U</text>
      </g>
      <g transform="translate(40,560)">
        <line x1="0" y1="0" x2="80" y2="0" stroke="#1f1611" strokeWidth="0.8"/>
        <line x1="0" y1="-3" x2="0" y2="3" stroke="#1f1611" strokeWidth="0.8"/>
        <line x1="40" y1="-2" x2="40" y2="2" stroke="#1f1611" strokeWidth="0.8"/>
        <line x1="80" y1="-3" x2="80" y2="3" stroke="#1f1611" strokeWidth="0.8"/>
        <text x="0" y="-8" fontFamily="JetBrains Mono, monospace" fontSize="8"
          fill="#1f1611" letterSpacing="1">0</text>
        <text x="80" y="-8" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="8"
          fill="#1f1611" letterSpacing="1">10 km</text>
      </g>
    </svg>
  );
}

function AdminMap() {
  return (
    <AdminShell active="peta" breadcrumb="Pengelolaan · Peta Anggota"
      action={
        <div style={{ display: 'flex', gap: 6 }}>
          <div style={{
            padding: '7px 12px', border: '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase', color: 'var(--ink-soft)',
          }}>↓ Unduh peta</div>
          <div style={{
            padding: '7px 14px', background: 'var(--ink)', color: 'var(--paper-3)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}>Saran Lokasi Acara</div>
        </div>
      }
    >
      <div style={{ marginBottom: 16 }}>
        <div className="smallcaps" style={{ marginBottom: 4 }}>Distribusi 1.284 anggota</div>
        <h1 className="masthead" style={{ margin: 0, fontSize: 32 }}>Peta Anggota Jepara</h1>
      </div>

      {/* Layer toggles */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, alignItems: 'center' }}>
        {[
          { t: 'Heatmap', active: true },
          { t: 'Titik anggota', active: true },
          { t: 'Kecamatan', active: true },
          { t: 'RSVP terakhir', active: false },
        ].map(l => (
          <div key={l.t} style={{
            padding: '6px 12px',
            background: l.active ? 'var(--ink)' : 'transparent',
            color: l.active ? 'var(--paper-3)' : 'var(--ink-soft)',
            border: l.active ? 'none' : '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 10,
          }}>
            <span style={{ marginRight: 6 }}>{l.active ? '◉' : '○'}</span>{l.t}
          </div>
        ))}
        <div style={{ flex: 1 }} />
        <span className="smallcaps" style={{ fontSize: 9 }}>Diperbarui: 5 mnt lalu</span>
      </div>

      {/* Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: 22, alignItems: 'stretch' }}>
        {/* Map */}
        <div style={{
          background: 'var(--paper-2)', border: '0.5px solid var(--ink)',
          minHeight: 560, position: 'relative',
        }}>
          <JeparaMap />
          {/* Map title overlay */}
          <div style={{
            position: 'absolute', top: 14, left: 14, padding: '6px 10px',
            background: 'rgba(245,233,216,0.85)', border: '0.5px solid var(--ink)',
          }}>
            <div className="smallcaps" style={{ fontSize: 9 }}>Kabupaten Jepara</div>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--ink)',
            }}>Distribusi anggota · Mei 2026</div>
          </div>
          {/* Legend */}
          <div style={{
            position: 'absolute', bottom: 14, left: 14, padding: '10px 12px',
            background: 'rgba(245,233,216,0.92)', border: '0.5px solid var(--ink)',
          }}>
            <div className="smallcaps" style={{ fontSize: 9, marginBottom: 6 }}>Kepadatan</div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              {[['10', 6], ['30', 9], ['80', 13], ['150+', 17]].map(([n, r]) => (
                <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{
                    width: r * 2, height: r * 2, borderRadius: '50%',
                    background: '#8b3a2a',
                  }}/>
                  <span style={{
                    fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-soft)',
                  }}>{n}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right rail */}
        <div>
          <h2 className="masthead" style={{ margin: 0, fontSize: 18, marginBottom: 8 }}>Pusat Kepadatan</h2>
          <div className="rule" />
          {[
            { name: 'Jepara (kota)', n: 218, pct: 17, hot: true },
            { name: 'Tahunan',       n: 187, pct: 15, hot: true },
            { name: 'Mlonggo',       n: 142, pct: 11, hot: true },
            { name: 'Pecangaan',     n: 92,  pct: 7 },
            { name: 'Bangsri',       n: 68,  pct: 5 },
            { name: 'Batealit',      n: 56,  pct: 4 },
            { name: 'Mayong',        n: 54,  pct: 4 },
            { name: 'Kembang',       n: 42,  pct: 3 },
            { name: 'Lainnya',       n: 425, pct: 34 },
          ].map((k, i) => (
            <div key={k.name} style={{
              padding: '10px 0', borderBottom: '0.5px solid var(--border)',
            }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
              }}>
                <span style={{
                  fontFamily: 'var(--font-display)', fontSize: 14,
                  color: k.hot ? 'var(--brick)' : 'var(--ink)',
                }}>{k.hot && '★ '}{k.name}</span>
                <span style={{
                  fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-soft)',
                }}>{k.n} <span style={{ color: 'var(--ink-faint)', fontSize: 9 }}>· {k.pct}%</span></span>
              </div>
              <div style={{
                marginTop: 4, height: 3, background: 'var(--border)',
              }}>
                <div style={{
                  height: '100%', width: `${k.pct * 4}%`,
                  background: k.hot ? 'var(--brick)' : 'var(--ink)',
                }}/>
              </div>
            </div>
          ))}

          {/* Suggestion */}
          <div style={{
            marginTop: 22, padding: '16px 18px',
            background: 'var(--ink)', color: 'var(--paper-3)',
          }}>
            <div className="smallcaps" style={{ color: '#e8b04b', marginBottom: 8 }}>
              ✦ Usulan untuk acara berikutnya
            </div>
            <p style={{
              margin: 0, fontFamily: 'var(--font-display)', fontSize: 15,
              lineHeight: 1.4, textWrap: 'balance',
            }}>Adakan di sekitar Jepara kota atau Tahunan — radius 5km menjangkau 547 anggota (43%).</p>
            <div style={{
              marginTop: 12, padding: '7px 12px', display: 'inline-block',
              background: 'var(--paper-3)', color: 'var(--ink)',
              fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}>+ Buat acara di sini</div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

Object.assign(window, { AdminModeration, AdminModerationDetail, AdminMap, JeparaMap });
