// Klasik — Events: list + detail with RSVP

function KlasikEvents() {
  const events = [
    {
      id: 'e1', date: '31', month: 'Mei', dow: 'Sab',
      title: 'Diskusi: "Bumi Manusia" Pramoedya',
      time: '15.30 — 17.30',
      place: 'Kedai Aksara, Jl. Pemuda',
      rsvp: 14, max: 20,
      featured: true,
    },
    {
      id: 'e2', date: '07', month: 'Jun', dow: 'Sab',
      title: 'Bedah puisi Sapardi · Sore di Pantai Kartini',
      time: '16.00 — 18.00',
      place: 'Gazebo Pantai Kartini',
      rsvp: 9, max: 15,
    },
    {
      id: 'e3', date: '14', month: 'Jun', dow: 'Sab',
      title: 'Kopdar penulis muda Jepara',
      time: '19.00 — 21.00',
      place: 'Perpustakaan Daerah, Bulu',
      rsvp: 6, max: 25,
    },
    {
      id: 'e4', date: '21', month: 'Jun', dow: 'Sab',
      title: 'Membaca Kartini — surat-surat lengkap',
      time: '14.00 — 16.30',
      place: 'Museum R.A. Kartini, Alun-alun',
      rsvp: 18, max: 30,
    },
  ];

  return (
    <div className="vibe-klasik" style={{
      width: '100%', minHeight: '100%', background: 'var(--paper)',
      paddingTop: 56, paddingBottom: 88,
    }}>
      {/* Masthead */}
      <div style={{ padding: '14px 22px 0' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        }}>
          <span className="smallcaps">Kalender Klub</span>
          <span className="smallcaps">Jepara &amp; sekitarnya</span>
        </div>
        <div className="rule" style={{ marginTop: 6, marginBottom: 6 }} />
        <h1 className="masthead" style={{
          margin: 0, fontSize: 32, lineHeight: 1, textAlign: 'center',
        }}>Acara Mendatang</h1>
        <div className="rule" style={{ marginTop: 8 }} />
        <div className="rule-thin" style={{ marginTop: 2 }} />
      </div>

      {/* Filter row */}
      <div className="noscroll" style={{
        padding: '14px 22px 4px',
        display: 'flex', gap: 8, overflowX: 'auto',
      }}>
        {['Semua', 'Diskusi', 'Bedah Buku', 'Kopdar', 'Bedah Puisi'].map((t, i) => (
          <div key={t} style={{
            padding: '5px 11px', whiteSpace: 'nowrap',
            background: i === 0 ? 'var(--ink)' : 'transparent',
            color: i === 0 ? 'var(--paper-3)' : 'var(--ink-soft)',
            border: i === 0 ? 'none' : '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 10,
            letterSpacing: '0.04em',
          }}>{t}</div>
        ))}
      </div>

      {/* Events list */}
      <div style={{ padding: '14px 0 0' }}>
        {events.map((e, i) => (
          <div key={e.id} style={{
            display: 'flex', gap: 16, padding: '18px 22px',
            borderTop: '0.5px solid var(--border)',
            background: e.featured ? 'rgba(139,58,42,0.04)' : 'transparent',
          }}>
            {/* Date block */}
            <div style={{
              textAlign: 'center', minWidth: 56,
              borderRight: '0.5px solid var(--ink-mute)', paddingRight: 14,
            }}>
              <div className="smallcaps" style={{ fontSize: 9 }}>{e.dow}</div>
              <div className="masthead" style={{
                fontSize: 34, lineHeight: 1, color: e.featured ? 'var(--brick)' : 'var(--ink)',
                marginTop: 2,
              }}>{e.date}</div>
              <div className="smallcaps" style={{ fontSize: 9, marginTop: 2 }}>{e.month}</div>
            </div>

            {/* Content */}
            <div style={{ flex: 1 }}>
              {e.featured && (
                <div className="smallcaps" style={{
                  color: 'var(--brick)', marginBottom: 4, fontSize: 9,
                }}>★ Acara Berikutnya</div>
              )}
              <div className="masthead" style={{
                fontSize: 17, lineHeight: 1.15, color: 'var(--ink)',
                textWrap: 'balance',
              }}>{e.title}</div>
              <div style={{
                marginTop: 6, fontFamily: 'var(--font-body)', fontSize: 13,
                color: 'var(--ink-soft)', fontStyle: 'italic',
              }}>{e.time}</div>
              <div style={{
                marginTop: 2, fontFamily: 'var(--font-body)', fontSize: 13,
                color: 'var(--ink-soft)', fontStyle: 'italic',
              }}>{e.place}</div>
              <div style={{
                marginTop: 10, display: 'flex', alignItems: 'center', gap: 10,
              }}>
                <div style={{ display: 'flex' }}>
                  {[1,2,3].map((n, j) => (
                    <div key={n} style={{ marginLeft: j === 0 ? 0 : -6 }}>
                      <Avatar name={`A${n} B${n}`} size={20} ring ringColor="var(--paper)" />
                    </div>
                  ))}
                </div>
                <span style={{
                  fontFamily: 'var(--font-meta)', fontSize: 10,
                  color: 'var(--ink-mute)',
                }}>{e.rsvp} dari {e.max} hadir</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ padding: '20px 22px 0' }}>
        <div className="rule-thin" />
        <div className="smallcaps" style={{ textAlign: 'center', marginTop: 10 }}>
          Pendaftaran ditutup 3 hari sebelum acara
        </div>
      </div>

      <KlasikTabBar active="events" />
    </div>
  );
}

// ─────────────────────────── EVENT DETAIL + RSVP ───────────────────────────
function KlasikEventDetail() {
  return (
    <div className="vibe-klasik" style={{
      width: '100%', minHeight: '100%', background: 'var(--paper)',
      paddingTop: 56, paddingBottom: 110,
    }}>
      {/* Top chrome */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '10px 18px 8px',
      }}>
        <span className="smallcaps" style={{ fontSize: 10 }}>← Kembali</span>
        <span className="masthead" style={{ fontSize: 14 }}>Acara</span>
        <span className="smallcaps" style={{ fontSize: 10 }}>Bagikan</span>
      </div>
      <div className="rule-thin" style={{ margin: '0 18px' }} />

      {/* Poster — using StoryCover as a poster styled card */}
      <div style={{ padding: '18px 22px 0' }}>
        <div style={{
          background: '#3a2a1f', color: '#e8c97a', borderRadius: 4,
          padding: '32px 26px 26px', position: 'relative',
          aspectRatio: '4 / 3',
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.04)',
        }}>
          <div style={{
            position: 'absolute', inset: 16,
            border: '0.5px solid rgba(232,201,122,0.4)', pointerEvents: 'none',
          }} />
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            fontFamily: 'var(--font-meta)', fontSize: 9, opacity: 0.7,
            letterSpacing: '0.15em', textTransform: 'uppercase',
          }}>
            <span>Pustaka · Bookclub Jepara</span>
            <span>No. 31</span>
          </div>
          <div>
            <div style={{
              fontFamily: 'var(--font-meta)', fontSize: 9, opacity: 0.7,
              letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8,
            }}>Diskusi Karya</div>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: 32, lineHeight: 1,
              textWrap: 'balance', fontStyle: 'italic',
            }}>Bumi Manusia</div>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: 16, lineHeight: 1, marginTop: 6,
            }}>oleh Pramoedya Ananta Toer</div>
          </div>
          <div style={{
            fontFamily: 'var(--font-meta)', fontSize: 9, opacity: 0.6,
            letterSpacing: '0.15em', textTransform: 'uppercase',
            display: 'flex', justifyContent: 'space-between',
          }}>
            <span>Sabtu, 31 Mei 2026</span>
            <span>15.30 WIB</span>
          </div>
        </div>
      </div>

      {/* Title */}
      <div style={{ padding: '20px 22px 0' }}>
        <div className="smallcaps" style={{ color: 'var(--brick)' }}>Diskusi Buku</div>
        <h1 className="masthead" style={{
          margin: '6px 0 0', fontSize: 26, lineHeight: 1.1, textWrap: 'balance',
        }}>Diskusi Bulanan: "Bumi Manusia"</h1>
      </div>

      {/* Details rule list */}
      <div style={{ padding: '20px 22px 0' }}>
        <div className="rule-thin" />
        {[
          ['Tanggal', 'Sabtu, 31 Mei 2026'],
          ['Waktu', '15.30 — 17.30 WIB'],
          ['Tempat', 'Kedai Aksara, Jl. Pemuda No. 14'],
          ['Pemantik', 'Bayu Pramudita & Ratna Galuh'],
          ['Biaya', 'Gratis · pesan kopi sendiri'],
        ].map((row, i) => (
          <div key={i} style={{
            display: 'flex', justifyContent: 'space-between',
            padding: '10px 0', borderBottom: '0.5px solid var(--border)',
          }}>
            <span className="smallcaps" style={{ fontSize: 10 }}>{row[0]}</span>
            <span style={{
              fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--ink)',
            }}>{row[1]}</span>
          </div>
        ))}
      </div>

      {/* Description */}
      <div style={{ padding: '20px 22px 0' }}>
        <p style={{
          margin: 0, fontFamily: 'var(--font-body)', fontSize: 14.5,
          lineHeight: 1.55, color: 'var(--ink-soft)', textAlign: 'justify',
        }}>
          Kita akan membaca tiga bab pertama — sampai pertemuan Minke dengan Annelies. Bawa edisi cetak atau elektronik, dan satu kalimat favorit untuk dibagi. Kursi tersedia di lantai dua. Datang lebih awal kalau kamu butuh meja.
        </p>
      </div>

      {/* RSVP form section */}
      <div style={{ padding: '24px 22px 0' }}>
        <div className="rule" />
        <div style={{ padding: '14px 0 0' }}>
          <div className="smallcaps" style={{ color: 'var(--brick)', marginBottom: 10 }}>
            Konfirmasi Kehadiran
          </div>

          {/* Field: buku yang dibawa */}
          <div style={{ marginBottom: 18 }}>
            <div className="smallcaps" style={{ fontSize: 10, marginBottom: 6 }}>
              Buku yang akan kamu bawa
            </div>
            <div style={{
              padding: '10px 12px', border: '0.5px solid var(--ink)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              background: 'var(--paper-2)',
            }}>
              <div>
                <div style={{
                  fontFamily: 'var(--font-display)', fontSize: 15, color: 'var(--ink)',
                }}>Bumi Manusia</div>
                <div style={{
                  fontFamily: 'var(--font-body)', fontSize: 11.5,
                  color: 'var(--ink-mute)', fontStyle: 'italic',
                }}>Pramoedya · edisi Lentera Dipantara</div>
              </div>
              <span className="smallcaps" style={{ fontSize: 9, color: 'var(--brick)' }}>Ganti</span>
            </div>
          </div>

          {/* Field: lokasi keberangkatan */}
          <div style={{ marginBottom: 18 }}>
            <div className="smallcaps" style={{ fontSize: 10, marginBottom: 6 }}>
              Berangkat dari
            </div>
            <div style={{
              padding: '10px 12px', border: '0.5px solid var(--ink)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              background: 'var(--paper-2)',
            }}>
              <span style={{
                fontFamily: 'var(--font-display)', fontSize: 15, color: 'var(--ink)',
              }}>Mlonggo</span>
              <span className="smallcaps" style={{ fontSize: 9, color: 'var(--brick)' }}>Ganti</span>
            </div>
            <p style={{
              margin: '6px 0 0', fontFamily: 'var(--font-body)', fontSize: 11,
              color: 'var(--ink-mute)', fontStyle: 'italic', lineHeight: 1.4,
            }}>
              Admin pakai info ini untuk memilih lokasi kopdar berikutnya.
            </p>
          </div>

          {/* Field: catatan */}
          <div style={{ marginBottom: 8 }}>
            <div className="smallcaps" style={{ fontSize: 10, marginBottom: 6 }}>
              Catatan (opsional)
            </div>
            <div style={{
              padding: '10px 12px', border: '0.5px solid var(--ink)',
              background: 'var(--paper-2)', minHeight: 56,
              fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-faint)',
              fontStyle: 'italic',
            }}>Misal: aku datang agak telat, dari Mlonggo...</div>
          </div>
        </div>
      </div>

      {/* Attendees preview */}
      <div style={{ padding: '20px 22px 0' }}>
        <div className="rule-thin" />
        <div style={{
          padding: '14px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div className="smallcaps" style={{ marginBottom: 4 }}>14 dari 20 hadir</div>
            <div style={{ display: 'flex', marginTop: 6 }}>
              {['Ratna G','Bayu P','Wira A','Galuh W','Ranti S','Adi N'].map((n, j) => (
                <div key={n} style={{ marginLeft: j === 0 ? 0 : -8 }}>
                  <Avatar name={n} size={26} ring ringColor="var(--paper)" />
                </div>
              ))}
              <div style={{
                marginLeft: -8, width: 26, height: 26, borderRadius: '50%',
                background: 'var(--ink)', color: 'var(--paper-3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-meta)', fontSize: 9,
                border: '2px solid var(--paper)',
              }}>+8</div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky bottom */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        background: 'var(--paper)', borderTop: '0.5px solid var(--ink)',
        padding: '14px 22px 28px',
        display: 'flex', gap: 10, alignItems: 'center',
      }}>
        <button style={{
          flex: 0, padding: '12px 14px', background: 'transparent',
          border: '0.5px solid var(--ink)',
          fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.06em',
          textTransform: 'uppercase', color: 'var(--ink)',
        }}>❦ Simpan</button>
        <button style={{
          flex: 1, padding: '12px 14px', background: 'var(--brick)',
          color: 'var(--paper-3)', border: 'none',
          fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.08em',
          textTransform: 'uppercase', fontWeight: 500,
        }}>Konfirmasi RSVP</button>
      </div>
    </div>
  );
}

Object.assign(window, { KlasikEvents, KlasikEventDetail });
