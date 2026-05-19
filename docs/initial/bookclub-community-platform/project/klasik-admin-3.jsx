// Klasik Admin — events list + create/edit event form

// ─────────────────────────── EVENTS LIST (admin) ───────────────────────────
function AdminEvents() {
  const events = [
    {
      id: 'e1', date: '31', month: 'Mei', dow: 'Sab', year: '2026',
      title: 'Diskusi: "Bumi Manusia" Pramoedya',
      time: '15.30 — 17.30',
      place: 'Kedai Aksara, Jl. Pemuda',
      rsvp: 14, max: 20,
      status: 'Aktif',
      organizer: 'Bayu P. & Ratna G.',
    },
    {
      id: 'e2', date: '07', month: 'Jun', dow: 'Sab', year: '2026',
      title: 'Bedah puisi Sapardi · Sore di Pantai Kartini',
      time: '16.00 — 18.00',
      place: 'Gazebo Pantai Kartini',
      rsvp: 9, max: 15,
      status: 'Aktif',
      organizer: 'Tiyas Aria',
    },
    {
      id: 'e3', date: '14', month: 'Jun', dow: 'Sab', year: '2026',
      title: 'Kopdar penulis muda Jepara',
      time: '19.00 — 21.00',
      place: 'Perpustakaan Daerah, Bulu',
      rsvp: 6, max: 25,
      status: 'Aktif',
      organizer: 'Hasan B. (admin)',
    },
    {
      id: 'e4', date: '21', month: 'Jun', dow: 'Sab', year: '2026',
      title: 'Membaca Kartini — surat-surat lengkap',
      time: '14.00 — 16.30',
      place: 'Museum R.A. Kartini',
      rsvp: 18, max: 30,
      status: 'Aktif',
      organizer: 'Galuh Wijaya',
    },
    {
      id: 'e5', date: '05', month: 'Apr', dow: 'Sab', year: '2026',
      title: 'Bedah cerpen Eka Kurniawan',
      time: '15.00 — 17.00',
      place: 'Kedai Aksara',
      rsvp: 22, max: 22,
      status: 'Selesai',
      organizer: 'Ratna Galuh',
    },
    {
      id: 'e6', date: '01', month: 'Mar', dow: 'Sab', year: '2026',
      title: 'Pertemuan pertama Bookclub Jepara',
      time: '14.00 — 16.00',
      place: 'Alun-alun, di bawah pohon beringin',
      rsvp: 38, max: 50,
      status: 'Selesai',
      organizer: 'Hasan B.',
    },
  ];

  const statusColor = (s) => ({
    'Aktif': 'var(--brick)',
    'Selesai': 'var(--ink-mute)',
    'Draf': '#a85c2a',
  }[s]);

  return (
    <AdminShell active="acara" breadcrumb="Pengelolaan · Acara"
      action={
        <div style={{
          padding: '7px 14px', background: 'var(--ink)', color: 'var(--paper-3)',
          fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}>+ Buat Acara Baru</div>
      }
    >
      <div style={{ marginBottom: 18 }}>
        <div className="smallcaps" style={{ marginBottom: 4 }}>12 acara · 4 mendatang</div>
        <h1 className="masthead" style={{ margin: 0, fontSize: 32 }}>Acara Klub</h1>
      </div>

      {/* Filter */}
      <div style={{
        display: 'flex', gap: 8, marginBottom: 14, alignItems: 'center',
      }}>
        {['Semua · 12', 'Mendatang · 4', 'Selesai · 7', 'Draf · 1'].map((t, i) => (
          <div key={t} style={{
            padding: '6px 12px',
            background: i === 0 ? 'var(--ink)' : 'transparent',
            color: i === 0 ? 'var(--paper-3)' : 'var(--ink-soft)',
            border: i === 0 ? 'none' : '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 10,
          }}>{t}</div>
        ))}
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', gap: 4 }}>
          {['☰', '◫'].map((g, i) => (
            <div key={g} style={{
              width: 28, height: 26,
              border: '0.5px solid var(--ink-mute)',
              background: i === 0 ? 'var(--ink)' : 'transparent',
              color: i === 0 ? 'var(--paper-3)' : 'var(--ink-soft)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13,
            }}>{g}</div>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{
        background: 'var(--paper-2)', border: '0.5px solid var(--ink)',
      }}>
        {/* head */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '70px 2.2fr 1.2fr 1fr 1.2fr 0.9fr 0.5fr',
          padding: '10px 16px', gap: 10,
          borderBottom: '0.5px solid var(--ink)',
          background: 'var(--paper)',
        }}>
          {['Tgl', 'Acara', 'Tempat', 'Waktu', 'Pemantik', 'RSVP', ''].map((h, i) => (
            <div key={i} className="smallcaps" style={{ fontSize: 9 }}>{h}</div>
          ))}
        </div>
        {events.map((e, i) => (
          <div key={e.id} style={{
            display: 'grid',
            gridTemplateColumns: '70px 2.2fr 1.2fr 1fr 1.2fr 0.9fr 0.5fr',
            padding: '14px 16px', gap: 10, alignItems: 'center',
            borderBottom: i === events.length - 1 ? 'none' : '0.5px solid var(--border)',
            opacity: e.status === 'Selesai' ? 0.6 : 1,
          }}>
            {/* date block */}
            <div style={{ textAlign: 'center' }}>
              <div className="smallcaps" style={{ fontSize: 8 }}>{e.dow}</div>
              <div className="masthead" style={{
                fontSize: 22, lineHeight: 1, marginTop: 1,
                color: e.status === 'Aktif' ? 'var(--brick)' : 'var(--ink)',
              }}>{e.date}</div>
              <div className="smallcaps" style={{ fontSize: 8 }}>{e.month}</div>
            </div>
            <div>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 15, color: 'var(--ink)',
                lineHeight: 1.15,
              }}>{e.title}</div>
              <div style={{
                marginTop: 3, display: 'inline-block', padding: '2px 6px',
                fontFamily: 'var(--font-meta)', fontSize: 8.5, letterSpacing: '0.04em',
                border: `0.5px solid ${statusColor(e.status)}`,
                color: statusColor(e.status),
                textTransform: 'uppercase',
              }}>{e.status}</div>
            </div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: 12.5, color: 'var(--ink-soft)' }}>{e.place}</div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-soft)' }}>{e.time}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Avatar name={e.organizer} size={22} />
              <span style={{
                fontFamily: 'var(--font-body)', fontSize: 12,
                color: 'var(--ink-soft)', minWidth: 0, overflow: 'hidden',
                textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>{e.organizer}</span>
            </div>
            <div>
              <div style={{
                fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink)',
              }}>{e.rsvp}<span style={{ color: 'var(--ink-faint)' }}>/{e.max}</span></div>
              <div style={{
                marginTop: 3, height: 3, background: 'var(--border)',
              }}>
                <div style={{
                  height: '100%', width: `${(e.rsvp / e.max) * 100}%`,
                  background: e.rsvp === e.max ? 'var(--gold)' : 'var(--brick)',
                }}/>
              </div>
            </div>
            <div style={{ textAlign: 'right', color: 'var(--ink-mute)' }}>···</div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}

// ─────────────────────────── CREATE / EDIT EVENT FORM ───────────────────────────
function AdminEventForm() {
  return (
    <AdminShell active="acara" breadcrumb="Pengelolaan · Acara · Buat Baru"
      action={
        <div style={{ display: 'flex', gap: 6 }}>
          <div style={{
            padding: '7px 12px', border: '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase', color: 'var(--ink-soft)',
          }}>↶ Batalkan</div>
          <div style={{
            padding: '7px 12px', border: '0.5px solid var(--ink)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}>Simpan Draf</div>
          <div style={{
            padding: '7px 14px', background: 'var(--brick)', color: 'var(--paper-3)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}>Terbitkan Acara →</div>
        </div>
      }
    >
      <div style={{ marginBottom: 22 }}>
        <div className="smallcaps" style={{ marginBottom: 4, color: 'var(--brick)' }}>Acara baru · belum diterbitkan</div>
        <h1 className="masthead" style={{ margin: 0, fontSize: 32 }}>Buat Acara Klub</h1>
        <p style={{
          margin: '6px 0 0', fontFamily: 'var(--font-body)', fontSize: 13.5,
          color: 'var(--ink-soft)', fontStyle: 'italic', maxWidth: 600,
        }}>Setelah diterbitkan, semua anggota akan menerima kabar. Lokasi yang baik berdasarkan peta anggota: <strong>Jepara kota / Tahunan</strong>.</p>
      </div>

      <div style={{
        display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 28,
      }}>
        {/* Left: form */}
        <div>
          {/* Section 1 */}
          <div style={{ marginBottom: 28 }}>
            <div className="smallcaps" style={{ marginBottom: 12, color: 'var(--brick)' }}>I · Identitas Acara</div>

            {/* Title */}
            <div style={{ marginBottom: 18 }}>
              <div className="smallcaps" style={{ fontSize: 10, marginBottom: 6 }}>Judul *</div>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 24, lineHeight: 1.1,
                color: 'var(--ink)', borderBottom: '1px solid var(--ink)',
                paddingBottom: 8,
              }}>Diskusi: "Laut Bercerita" Leila S. Chudori
                <span style={{
                  display: 'inline-block', width: 1.5, height: 22,
                  background: 'var(--brick)', marginLeft: 2, verticalAlign: 'middle',
                }}>|</span>
              </div>
              <div style={{
                marginTop: 6, fontFamily: 'var(--font-meta)', fontSize: 9.5,
                color: 'var(--ink-faint)',
              }}>52 / 80 karakter</div>
            </div>

            {/* Kategori */}
            <div style={{ marginBottom: 18 }}>
              <div className="smallcaps" style={{ fontSize: 10, marginBottom: 6 }}>Topik</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[
                  { t: 'Diskusi Buku', a: true },
                  { t: 'Bedah Puisi', a: false },
                  { t: 'Kopdar', a: false },
                  { t: 'Workshop', a: false },
                  { t: 'Sejarah', a: false },
                  { t: '+ tambah', a: false, ghost: true },
                ].map(c => (
                  <div key={c.t} style={{
                    padding: '5px 10px',
                    background: c.a ? 'var(--ink)' : 'transparent',
                    color: c.a ? 'var(--paper-3)' : 'var(--ink-mute)',
                    border: c.a ? 'none' : `0.5px ${c.ghost ? 'dashed' : 'solid'} var(--ink-mute)`,
                    fontFamily: 'var(--font-meta)', fontSize: 10,
                  }}>{c.t}</div>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <div className="smallcaps" style={{ fontSize: 10, marginBottom: 6 }}>Deskripsi</div>
              <div style={{
                padding: '12px 14px', border: '0.5px solid var(--ink)',
                background: 'var(--paper-2)',
                fontFamily: 'var(--font-body)', fontSize: 14, lineHeight: 1.55,
                color: 'var(--ink-soft)', minHeight: 100,
              }}>
                Kita akan membaca dan membahas tiga bab pertama "Laut Bercerita" — sampai babak ditangkapnya Biru Laut. Pertemuan akan terbagi tiga: 30 menit konteks sejarah, 60 menit diskusi, 30 menit free-write...
              </div>
            </div>
          </div>

          {/* Section 2 */}
          <div style={{ marginBottom: 28 }}>
            <div className="smallcaps" style={{ marginBottom: 12, color: 'var(--brick)' }}>II · Waktu &amp; Tempat</div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <div className="smallcaps" style={{ fontSize: 10, marginBottom: 6 }}>Tanggal *</div>
                <div style={{
                  padding: '10px 12px', border: '0.5px solid var(--ink)',
                  background: 'var(--paper-2)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 14 }}>Sabtu, 28 Juni 2026</span>
                  <span style={{ color: 'var(--ink-mute)' }}>📅</span>
                </div>
              </div>
              <div>
                <div className="smallcaps" style={{ fontSize: 10, marginBottom: 6 }}>Waktu *</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <div style={{
                    flex: 1, padding: '10px 12px', border: '0.5px solid var(--ink)',
                    background: 'var(--paper-2)',
                  }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 14 }}>15.30</span>
                  </div>
                  <div style={{
                    flex: 1, padding: '10px 12px', border: '0.5px solid var(--ink-mute)',
                    background: 'var(--paper-2)',
                  }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--ink-mute)' }}>17.30</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <div className="smallcaps" style={{ fontSize: 10, marginBottom: 6 }}>Lokasi *</div>
              <div style={{
                padding: '10px 12px', border: '0.5px solid var(--ink)',
                background: 'var(--paper-2)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 14 }}>Kedai Aksara, Jl. Pemuda No. 14</div>
                  <div style={{
                    fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-mute)', marginTop: 2,
                  }}>Jepara Kota · ±20 anggota dalam 5km</div>
                </div>
                <span className="smallcaps" style={{ fontSize: 9, color: 'var(--brick)' }}>Ganti</span>
              </div>
              <p style={{
                margin: '6px 0 0', fontFamily: 'var(--font-body)', fontSize: 11,
                color: 'var(--ink-mute)', fontStyle: 'italic',
              }}>
                💡 Berdasarkan peta anggota, Jepara kota menjangkau 218 anggota dalam jarak dekat.
              </p>
            </div>
          </div>

          {/* Section 3 */}
          <div>
            <div className="smallcaps" style={{ marginBottom: 12, color: 'var(--brick)' }}>III · Pengaturan</div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
              <div>
                <div className="smallcaps" style={{ fontSize: 10, marginBottom: 6 }}>Kapasitas</div>
                <div style={{
                  padding: '10px 12px', border: '0.5px solid var(--ink)',
                  background: 'var(--paper-2)', fontFamily: 'var(--font-display)', fontSize: 14,
                }}>20 orang</div>
              </div>
              <div>
                <div className="smallcaps" style={{ fontSize: 10, marginBottom: 6 }}>Biaya</div>
                <div style={{
                  padding: '10px 12px', border: '0.5px solid var(--ink)',
                  background: 'var(--paper-2)', fontFamily: 'var(--font-display)', fontSize: 14,
                }}>Gratis</div>
              </div>
            </div>

            {/* Toggles */}
            <div>
              {[
                { t: 'Minta peserta menyebut buku yang dibawa', d: 'Membantu kurasi diskusi', on: true },
                { t: 'Minta peserta menyebut lokasi berangkat', d: 'Untuk pemilihan tempat berikutnya', on: true },
                { t: 'Tutup pendaftaran 3 hari sebelum acara', d: '', on: true },
                { t: 'Kirim pengingat 1 hari sebelumnya', d: '', on: false },
              ].map((tg, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '11px 0',
                  borderTop: i === 0 ? '0.5px solid var(--border)' : 'none',
                  borderBottom: '0.5px solid var(--border)',
                }}>
                  <div style={{
                    width: 32, height: 18, borderRadius: 9,
                    background: tg.on ? 'var(--ink)' : 'var(--border)',
                    position: 'relative', flexShrink: 0,
                  }}>
                    <div style={{
                      position: 'absolute', top: 2, left: tg.on ? 16 : 2,
                      width: 14, height: 14, borderRadius: 7, background: 'var(--paper-3)',
                    }}/>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--ink)' }}>{tg.t}</div>
                    {tg.d && (
                      <div style={{
                        marginTop: 2, fontFamily: 'var(--font-body)', fontSize: 12,
                        color: 'var(--ink-mute)', fontStyle: 'italic',
                      }}>{tg.d}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: poster preview */}
        <div>
          <div className="smallcaps" style={{ marginBottom: 12 }}>Pratinjau Poster</div>
          <div style={{
            background: '#3a2a1f', color: '#e8c97a', borderRadius: 4,
            padding: '32px 26px 26px', position: 'relative',
            aspectRatio: '3 / 4',
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.04)',
          }}>
            <div style={{
              position: 'absolute', inset: 16,
              border: '0.5px solid rgba(232,201,122,0.4)', pointerEvents: 'none',
            }}/>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, opacity: 0.7,
              letterSpacing: '0.15em', textTransform: 'uppercase',
            }}>
              <span>Pustaka · Bookclub Jepara</span>
              <span>No. 32</span>
            </div>
            <div>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace', fontSize: 9, opacity: 0.7,
                letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 10,
              }}>Diskusi Karya</div>
              <div style={{
                fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 36, lineHeight: 1,
                textWrap: 'balance', fontStyle: 'italic',
              }}>Laut<br/>Bercerita</div>
              <div style={{
                fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 14,
                lineHeight: 1, marginTop: 10,
              }}>oleh Leila S. Chudori</div>
            </div>
            <div style={{
              fontFamily: 'JetBrains Mono, monospace', fontSize: 9, opacity: 0.6,
              letterSpacing: '0.15em', textTransform: 'uppercase',
              display: 'flex', justifyContent: 'space-between',
            }}>
              <span>Sab, 28 Jun</span>
              <span>15.30 WIB</span>
            </div>
          </div>

          <div style={{
            marginTop: 12, display: 'flex', gap: 6,
          }}>
            <div style={{
              flex: 1, padding: '8px 12px', border: '0.5px solid var(--ink-mute)',
              fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
              textAlign: 'center', textTransform: 'uppercase', color: 'var(--ink-soft)',
            }}>↑ Unggah poster sendiri</div>
            <div style={{
              flex: 1, padding: '8px 12px', border: '0.5px solid var(--ink-mute)',
              fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
              textAlign: 'center', textTransform: 'uppercase', color: 'var(--ink-soft)',
            }}>↓ Unduh PNG</div>
          </div>

          {/* Reach estimator */}
          <div style={{
            marginTop: 22, padding: '14px 16px',
            background: 'var(--paper-2)', border: '0.5px solid var(--ink)',
          }}>
            <div className="smallcaps" style={{ marginBottom: 8 }}>Perkiraan Jangkauan</div>
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
            }}>
              <span style={{
                fontFamily: 'var(--font-display)', fontSize: 14,
              }}>Akan dilihat oleh</span>
              <span className="masthead" style={{
                fontSize: 24, color: 'var(--brick)',
              }}>1.284</span>
            </div>
            <div style={{
              marginTop: 8, fontFamily: 'var(--font-body)', fontSize: 12,
              color: 'var(--ink-mute)', fontStyle: 'italic', lineHeight: 1.4,
            }}>±547 anggota tinggal dalam radius 10km dari Kedai Aksara.</div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

Object.assign(window, { AdminEvents, AdminEventForm });
