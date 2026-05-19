// Klasik Admin — shared shell + dashboard + users list + user detail

// ─────────────────────────── SHELL ───────────────────────────
function AdminShell({ active = 'dasbor', children, breadcrumb, action }) {
  const nav = [
    { id: 'dasbor',     label: 'Dasbor',     icon: '◆' },
    { id: 'anggota',    label: 'Anggota',    icon: '◉', count: 1284 },
    { id: 'cerita',     label: 'Cerita',     icon: '✎', count: 312, badge: 4 },
    { id: 'acara',      label: 'Acara',      icon: '✦', count: 12 },
    { id: 'peta',       label: 'Peta',       icon: '◎' },
    { id: 'laporan',    label: 'Laporan',    icon: '▤' },
  ];
  return (
    <div className="vibe-klasik" style={{
      width: '100%', height: '100%', background: 'var(--paper)',
      display: 'flex', color: 'var(--ink)',
    }}>
      {/* Sidebar */}
      <aside style={{
        width: 232, background: 'var(--paper-2)',
        borderRight: '0.5px solid var(--ink)',
        display: 'flex', flexDirection: 'column',
      }}>
        {/* Logo */}
        <div style={{ padding: '24px 22px 14px', borderBottom: '0.5px solid var(--ink)' }}>
          <div className="masthead" style={{
            fontSize: 28, lineHeight: 1, letterSpacing: '0.01em',
          }}>Pustaka</div>
          <div className="smallcaps" style={{ marginTop: 4, fontSize: 9 }}>
            Admin &nbsp;·&nbsp; Bookclub Jepara
          </div>
        </div>

        {/* Nav */}
        <div style={{ padding: '18px 12px', flex: 1 }}>
          <div className="smallcaps" style={{
            paddingLeft: 10, fontSize: 9, marginBottom: 8,
          }}>Pengelolaan</div>
          {nav.map(n => (
            <div key={n.id} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 10px', cursor: 'pointer',
              background: n.id === active ? 'var(--ink)' : 'transparent',
              color: n.id === active ? 'var(--paper-3)' : 'var(--ink-soft)',
              borderRadius: 2, marginBottom: 2,
            }}>
              <span style={{
                fontSize: 12, opacity: 0.7,
                color: n.id === active ? 'var(--paper-3)' : 'var(--brick)',
              }}>{n.icon}</span>
              <span style={{
                fontFamily: 'var(--font-display)', fontSize: 14, flex: 1,
              }}>{n.label}</span>
              {n.badge && (
                <span style={{
                  background: 'var(--brick)', color: 'var(--paper-3)',
                  fontFamily: 'var(--font-meta)', fontSize: 9,
                  padding: '1px 6px', borderRadius: 2,
                }}>{n.badge}</span>
              )}
              {!n.badge && n.count && (
                <span style={{
                  fontFamily: 'var(--font-meta)', fontSize: 9,
                  color: n.id === active ? 'rgba(245,233,216,0.6)' : 'var(--ink-faint)',
                }}>{n.count}</span>
              )}
            </div>
          ))}
        </div>

        {/* User card */}
        <div style={{
          padding: '14px 16px', borderTop: '0.5px solid var(--ink)',
          display: 'flex', gap: 10, alignItems: 'center',
        }}>
          <Avatar name="Hasan Basuki" size={32} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--ink)',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>Hasan Basuki</div>
            <div className="smallcaps" style={{ fontSize: 8 }}>Admin Klub</div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Top bar */}
        <div style={{
          height: 56, borderBottom: '0.5px solid var(--ink)',
          padding: '0 24px', display: 'flex', alignItems: 'center', gap: 16,
          background: 'var(--paper)',
        }}>
          <div style={{
            fontFamily: 'var(--font-meta)', fontSize: 10,
            color: 'var(--ink-mute)', letterSpacing: '0.06em',
          }}>{breadcrumb || 'Dasbor'}</div>
          <div style={{ flex: 1 }} />
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            border: '0.5px solid var(--ink-mute)', padding: '6px 10px',
            background: 'var(--paper-2)', width: 260,
          }}>
            <span style={{ color: 'var(--ink-mute)', fontSize: 12 }}>⌕</span>
            <span style={{
              fontFamily: 'var(--font-body)', fontSize: 13,
              color: 'var(--ink-faint)', fontStyle: 'italic',
            }}>Cari anggota, cerita, acara...</span>
            <span style={{
              marginLeft: 'auto', fontFamily: 'var(--font-meta)', fontSize: 9,
              color: 'var(--ink-faint)', border: '0.5px solid var(--ink-faint)',
              padding: '1px 4px',
            }}>⌘K</span>
          </div>
          {action}
        </div>

        {/* Content area */}
        <div style={{ flex: 1, overflow: 'auto', padding: '24px 32px' }}>
          {children}
        </div>
      </main>
    </div>
  );
}

// ─────────────────────────── DASHBOARD ───────────────────────────
function AdminDashboard() {
  const stats = [
    { label: 'Anggota', value: 1284, delta: '+ 23 minggu ini', glyph: '◉' },
    { label: 'Cerita terbit', value: 312, delta: '+ 8 minggu ini', glyph: '✎' },
    { label: 'Acara aktif', value: 12, delta: '4 dalam 30 hari', glyph: '✦' },
    { label: 'Laporan tertunda', value: 4, delta: 'butuh perhatian', glyph: '⚠', warn: true },
  ];
  const recent = [
    { who: 'Ratna Galuh', what: 'menerbitkan cerita baru', target: '"Malam Tanpa Bulan di Karimunjawa"', when: '14 mnt' },
    { who: 'Wira Anggara', what: 'mendaftar untuk acara', target: 'Diskusi Bumi Manusia · 31 Mei', when: '32 mnt' },
    { who: 'Pengguna Anonim', what: 'melaporkan komentar di', target: '"Catatan Kecil dari Pulau Panjang"', when: '1 jam', flag: true },
    { who: 'Adi Nugroho', what: 'bergabung dari', target: 'Pecangaan', when: '2 jam' },
    { who: 'Sekar Wangi', what: 'menyorot 5 kalimat di', target: '"Surat dari Pantai Bandengan"', when: '3 jam' },
  ];

  return (
    <AdminShell active="dasbor" breadcrumb="Dasbor · Ikhtisar"
      action={
        <div style={{
          padding: '7px 14px', background: 'var(--ink)', color: 'var(--paper-3)',
          fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}>+ Acara Baru</div>
      }
    >
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div className="smallcaps" style={{ marginBottom: 4 }}>Edisi 14 Mei 2026</div>
        <h1 className="masthead" style={{
          margin: 0, fontSize: 36, lineHeight: 1.05,
        }}>Selamat sore, Hasan.</h1>
        <p style={{
          margin: '6px 0 0', fontFamily: 'var(--font-body)', fontSize: 14.5,
          color: 'var(--ink-soft)', fontStyle: 'italic',
        }}>4 laporan menunggu, dan 1 acara mulai 17 hari lagi.</p>
      </div>

      {/* KPI grid */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28,
      }}>
        {stats.map(s => (
          <div key={s.label} style={{
            padding: '16px 18px',
            background: 'var(--paper-2)',
            border: '0.5px solid var(--ink)',
            borderTop: `3px solid ${s.warn ? 'var(--brick)' : 'var(--ink)'}`,
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
            }}>
              <span className="smallcaps" style={{ fontSize: 9.5 }}>{s.label}</span>
              <span style={{ color: 'var(--brick)', fontSize: 13 }}>{s.glyph}</span>
            </div>
            <div className="masthead" style={{
              fontSize: 38, lineHeight: 1, marginTop: 8,
              color: s.warn ? 'var(--brick)' : 'var(--ink)',
            }}>{s.value}</div>
            <div style={{
              marginTop: 8, fontFamily: 'var(--font-meta)', fontSize: 10,
              color: s.warn ? 'var(--brick)' : 'var(--ink-mute)',
            }}>{s.delta}</div>
          </div>
        ))}
      </div>

      {/* Two columns */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 22,
      }}>
        {/* Recent activity */}
        <div>
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
            marginBottom: 10,
          }}>
            <h2 className="masthead" style={{ margin: 0, fontSize: 18 }}>Kegiatan Terkini</h2>
            <span className="smallcaps" style={{ color: 'var(--brick)', fontSize: 9 }}>Semua →</span>
          </div>
          <div className="rule" />
          {recent.map((r, i) => (
            <div key={i} style={{
              display: 'flex', gap: 12, padding: '12px 0',
              borderBottom: '0.5px solid var(--border)',
              background: r.flag ? 'rgba(139,58,42,0.05)' : 'transparent',
              paddingLeft: r.flag ? 10 : 0, marginLeft: r.flag ? -10 : 0,
              paddingRight: r.flag ? 10 : 0,
            }}>
              <Avatar name={r.who} size={32} />
              <div style={{ flex: 1 }}>
                <div style={{
                  fontFamily: 'var(--font-body)', fontSize: 13.5, lineHeight: 1.4,
                  color: 'var(--ink-soft)',
                }}>
                  <span style={{
                    fontFamily: 'var(--font-display)', color: 'var(--ink)',
                  }}>{r.who}</span> {r.what}{' '}
                  <span style={{
                    fontFamily: 'var(--font-display)', color: 'var(--ink)', fontStyle: 'italic',
                  }}>{r.target}</span>
                </div>
                <div style={{
                  marginTop: 2, fontFamily: 'var(--font-meta)', fontSize: 9.5,
                  color: 'var(--ink-mute)',
                }}>{r.when} lalu {r.flag && <span style={{ color: 'var(--brick)' }}>· ⚠ Dilaporkan</span>}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Right column */}
        <div>
          {/* Upcoming event */}
          <h2 className="masthead" style={{ margin: 0, fontSize: 18, marginBottom: 10 }}>Acara Berikutnya</h2>
          <div className="rule" />
          <div style={{
            background: '#3a2a1f', color: '#e8c97a', padding: 18, marginTop: 12,
          }}>
            <div style={{
              fontFamily: 'var(--font-meta)', fontSize: 9, opacity: 0.7,
              letterSpacing: '0.15em', textTransform: 'uppercase',
            }}>Sabtu, 31 Mei 2026</div>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: 22, marginTop: 6, lineHeight: 1.1,
            }}>Diskusi: Bumi Manusia</div>
            <div style={{
              marginTop: 12, fontFamily: 'var(--font-body)', fontSize: 12.5,
              opacity: 0.85,
            }}>Kedai Aksara · 15.30 WIB</div>
            <div style={{
              marginTop: 14, display: 'flex', justifyContent: 'space-between',
              fontFamily: 'var(--font-meta)', fontSize: 10,
            }}>
              <span>14 dari 20 RSVP</span>
              <span style={{ color: '#e8b04b' }}>Kelola →</span>
            </div>
          </div>

          {/* Quick actions */}
          <h2 className="masthead" style={{ margin: '22px 0 10px', fontSize: 18 }}>Aksi Cepat</h2>
          <div className="rule" />
          {[
            ['Tinjau 4 laporan', '⚠'],
            ['Setujui 7 anggota baru', '◉'],
            ['Sunting acara berikutnya', '✦'],
            ['Lihat heatmap Jepara', '◎'],
          ].map((a, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '12px 0', borderBottom: '0.5px solid var(--border)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ color: 'var(--brick)' }}>{a[1]}</span>
                <span style={{
                  fontFamily: 'var(--font-display)', fontSize: 14,
                }}>{a[0]}</span>
              </div>
              <span style={{ color: 'var(--brick)', fontSize: 14 }}>→</span>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

// ─────────────────────────── USERS LIST ───────────────────────────
function AdminUsers() {
  const users = [
    { name: 'Tiyas Aria',        from: 'Mlonggo',     joined: 'Mar 2024', stories: 6,  shelf: 18, status: 'Aktif',   role: 'Anggota' },
    { name: 'Bayu Pramudita',    from: 'Tahunan',     joined: 'Feb 2024', stories: 12, shelf: 41, status: 'Aktif',   role: 'Kontributor' },
    { name: 'Ratna Galuh',       from: 'Bangsri',     joined: 'Feb 2024', stories: 8,  shelf: 23, status: 'Aktif',   role: 'Anggota' },
    { name: 'Wira Anggara',      from: 'Mlonggo',     joined: 'Apr 2024', stories: 3,  shelf: 17, status: 'Aktif',   role: 'Anggota' },
    { name: 'Galuh Wijaya',      from: 'Jepara',      joined: 'Mar 2024', stories: 5,  shelf: 12, status: 'Aktif',   role: 'Anggota' },
    { name: 'Ranti Saraswati',   from: 'Pecangaan',   joined: 'Jul 2024', stories: 2,  shelf: 9,  status: 'Aktif',   role: 'Anggota' },
    { name: 'Adi Nugroho',       from: 'Kalinyamatan',joined: 'Mei 2026', stories: 0,  shelf: 0,  status: 'Baru',    role: 'Anggota' },
    { name: 'Sekar Wangi',       from: 'Tahunan',     joined: 'Jan 2025', stories: 4,  shelf: 14, status: 'Aktif',   role: 'Anggota' },
    { name: 'Damar Putra',       from: 'Karimunjawa', joined: 'Agu 2024', stories: 7,  shelf: 21, status: 'Aktif',   role: 'Anggota' },
    { name: 'Maya Kartika',      from: 'Welahan',     joined: 'Sep 2024', stories: 1,  shelf: 8,  status: 'Dibekukan', role: 'Anggota' },
    { name: 'Anonim',            from: 'Jepara',      joined: 'Apr 2026', stories: 0,  shelf: 0,  status: 'Dibanned', role: 'Anggota' },
  ];

  const statusColor = (s) => ({
    'Aktif': 'var(--ink-soft)',
    'Baru': 'var(--gold)',
    'Dibekukan': '#a85c2a',
    'Dibanned': 'var(--brick)',
  }[s]);

  return (
    <AdminShell active="anggota" breadcrumb="Pengelolaan · Anggota"
      action={
        <div style={{ display: 'flex', gap: 6 }}>
          <div style={{
            padding: '7px 12px', border: '0.5px solid var(--ink)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}>↓ Ekspor CSV</div>
          <div style={{
            padding: '7px 14px', background: 'var(--ink)', color: 'var(--paper-3)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}>+ Undang Anggota</div>
        </div>
      }
    >
      <div style={{ marginBottom: 18 }}>
        <div className="smallcaps" style={{ marginBottom: 4 }}>1.284 anggota terdaftar</div>
        <h1 className="masthead" style={{ margin: 0, fontSize: 32 }}>Daftar Anggota</h1>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex', gap: 8, marginBottom: 14, alignItems: 'center',
      }}>
        {['Semua · 1284', 'Aktif · 1238', 'Baru · 23', 'Dibekukan · 18', 'Dibanned · 5'].map((t, i) => (
          <div key={t} style={{
            padding: '6px 12px',
            background: i === 0 ? 'var(--ink)' : 'transparent',
            color: i === 0 ? 'var(--paper-3)' : 'var(--ink-soft)',
            border: i === 0 ? 'none' : '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 10,
          }}>{t}</div>
        ))}
        <div style={{ flex: 1 }} />
        <span className="smallcaps" style={{ fontSize: 9 }}>Urutkan: Terbaru ↓</span>
      </div>

      {/* Table */}
      <div style={{
        background: 'var(--paper-2)', border: '0.5px solid var(--ink)',
      }}>
        {/* head */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2.2fr 1.2fr 1fr 1fr 1fr 1.2fr 0.6fr',
          padding: '10px 16px', gap: 10,
          borderBottom: '0.5px solid var(--ink)',
          background: 'var(--paper)',
        }}>
          {['Nama', 'Asal', 'Bergabung', 'Cerita', 'Rak', 'Status', ''].map((h, i) => (
            <div key={i} className="smallcaps" style={{ fontSize: 9 }}>{h}</div>
          ))}
        </div>
        {/* rows */}
        {users.map((u, i) => (
          <div key={u.name} style={{
            display: 'grid',
            gridTemplateColumns: '2.2fr 1.2fr 1fr 1fr 1fr 1.2fr 0.6fr',
            padding: '10px 16px', gap: 10, alignItems: 'center',
            borderBottom: i === users.length - 1 ? 'none' : '0.5px solid var(--border)',
            background: u.status === 'Dibanned' ? 'rgba(139,58,42,0.03)' : 'transparent',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar name={u.name} size={28} />
              <div>
                <div style={{
                  fontFamily: 'var(--font-display)', fontSize: 14,
                  color: u.status === 'Dibanned' ? 'var(--ink-faint)' : 'var(--ink)',
                  textDecoration: u.status === 'Dibanned' ? 'line-through' : 'none',
                }}>{u.name}</div>
                <div style={{
                  fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)',
                }}>{u.role}</div>
              </div>
            </div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-soft)' }}>{u.from}</div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)' }}>{u.joined}</div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-soft)' }}>{u.stories}</div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-soft)' }}>{u.shelf}</div>
            <div style={{
              display: 'inline-block', padding: '3px 8px',
              fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.04em',
              border: `0.5px solid ${statusColor(u.status)}`,
              color: statusColor(u.status),
              textTransform: 'uppercase', justifySelf: 'start',
            }}>{u.status}</div>
            <div style={{ textAlign: 'right', color: 'var(--ink-mute)' }}>···</div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div style={{
        marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span className="smallcaps" style={{ fontSize: 10 }}>
          Menampilkan 1—11 dari 1.284
        </span>
        <div style={{ display: 'flex', gap: 4 }}>
          {['‹', '1', '2', '3', '···', '117', '›'].map((p, i) => (
            <div key={i} style={{
              minWidth: 28, padding: '5px 8px', textAlign: 'center',
              border: '0.5px solid var(--ink-mute)',
              background: p === '1' ? 'var(--ink)' : 'transparent',
              color: p === '1' ? 'var(--paper-3)' : 'var(--ink-soft)',
              fontFamily: 'var(--font-meta)', fontSize: 11,
            }}>{p}</div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

// ─────────────────────────── USER DETAIL ───────────────────────────
function AdminUserDetail() {
  return (
    <AdminShell active="anggota" breadcrumb="Pengelolaan · Anggota · Maya Kartika"
      action={
        <div style={{ display: 'flex', gap: 6 }}>
          <div style={{
            padding: '7px 12px', border: '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase', color: 'var(--ink-soft)',
          }}>↩ Pesan ke pengguna</div>
          <div style={{
            padding: '7px 12px', border: '0.5px solid var(--brick)',
            color: 'var(--brick)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}>Bekukan</div>
          <div style={{
            padding: '7px 14px', background: 'var(--brick)', color: 'var(--paper-3)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}>⚠ Banned Pengguna</div>
        </div>
      }
    >
      {/* Identity */}
      <div style={{
        display: 'flex', gap: 24, alignItems: 'flex-start',
        paddingBottom: 22, borderBottom: '0.5px solid var(--ink)',
      }}>
        <Avatar name="Maya Kartika" size={88} />
        <div style={{ flex: 1 }}>
          <div className="smallcaps" style={{ marginBottom: 6, color: '#a85c2a' }}>
            ⚠ Dibekukan sementara · sejak 12 Mei 2026
          </div>
          <h1 className="masthead" style={{ margin: 0, fontSize: 30, lineHeight: 1.05 }}>Maya Kartika</h1>
          <div className="smallcaps" style={{ marginTop: 4 }}>Welahan, Jepara · maya.kart@gmail.com</div>
          <p style={{
            margin: '10px 0 0', fontFamily: 'var(--font-body)', fontSize: 14,
            fontStyle: 'italic', color: 'var(--ink-soft)',
          }}>"Aku menulis kalau sedang tidak bisa tidur."</p>
          <div style={{
            marginTop: 12, display: 'flex', gap: 24,
          }}>
            {[
              ['Bergabung', 'Sep 2024'],
              ['Cerita', '1'],
              ['Rak buku', '8'],
              ['Acara dihadiri', '3'],
              ['Pelaporan', '2', true],
            ].map(([l, v, warn]) => (
              <div key={l}>
                <div className="smallcaps" style={{ fontSize: 9 }}>{l}</div>
                <div className="masthead" style={{
                  fontSize: 18, marginTop: 2,
                  color: warn ? 'var(--brick)' : 'var(--ink)',
                }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{
        display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 24, marginTop: 22,
      }}>
        {/* Reports against this user */}
        <div>
          <h2 className="masthead" style={{ margin: 0, fontSize: 18, marginBottom: 8 }}>Riwayat Laporan</h2>
          <div className="rule" />
          {[
            { d: '12 Mei 2026', r: 'Komentar provokatif', s: 'Ditegur', target: '"Catatan Kecil dari Pulau Panjang"' },
            { d: '08 Apr 2026', r: 'Tulisan menyinggung SARA', s: 'Disembunyikan', target: '"Malam yang tidak kembali"' },
          ].map((r, i) => (
            <div key={i} style={{
              padding: '14px 0', borderBottom: '0.5px solid var(--border)',
              display: 'flex', justifyContent: 'space-between', gap: 16,
            }}>
              <div style={{ flex: 1 }}>
                <div style={{
                  fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--ink)',
                }}>{r.r}</div>
                <div style={{
                  marginTop: 3, fontFamily: 'var(--font-body)', fontSize: 12.5,
                  color: 'var(--ink-soft)', fontStyle: 'italic',
                }}>{r.target}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="smallcaps" style={{ fontSize: 9, color: 'var(--brick)' }}>{r.s}</div>
                <div style={{
                  marginTop: 3, fontFamily: 'var(--font-meta)', fontSize: 9.5,
                  color: 'var(--ink-mute)',
                }}>{r.d}</div>
              </div>
            </div>
          ))}

          <h2 className="masthead" style={{ margin: '24px 0 8px', fontSize: 18 }}>Cerita Terbit</h2>
          <div className="rule" />
          <div style={{
            padding: '14px 0', display: 'flex', gap: 12,
            borderBottom: '0.5px solid var(--border)',
          }}>
            <StoryCover title="Malam yang tidak kembali" author="Maya Kartika" width={44} height={60} />
            <div style={{ flex: 1 }}>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 15, color: 'var(--ink)',
              }}>Malam yang tidak kembali</div>
              <div style={{
                marginTop: 3, fontFamily: 'var(--font-meta)', fontSize: 9.5,
                color: 'var(--ink-mute)',
              }}>08 Apr 2026 · Disembunyikan oleh admin</div>
            </div>
          </div>
        </div>

        {/* Audit log */}
        <div>
          <h2 className="masthead" style={{ margin: 0, fontSize: 18, marginBottom: 8 }}>Catatan Admin</h2>
          <div className="rule" />
          {[
            ['12 Mei', 'Akun dibekukan oleh Hasan B.', 'Pelaporan kedua dalam 30 hari'],
            ['12 Mei', 'Komentar dihapus', 'Bertentangan dengan Etika Komunitas §3'],
            ['08 Apr', 'Cerita disembunyikan', 'Konten SARA — 4 pelaporan'],
            ['12 Sep 24', 'Profil dibuat via Google', 'Dari Welahan, Jepara'],
          ].map((e, i) => (
            <div key={i} style={{
              padding: '12px 0', borderBottom: '0.5px solid var(--border)',
            }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
              }}>
                <span style={{
                  fontFamily: 'var(--font-display)', fontSize: 13.5, color: 'var(--ink)',
                }}>{e[1]}</span>
                <span style={{
                  fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-faint)',
                }}>{e[0]}</span>
              </div>
              <div style={{
                marginTop: 3, fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--ink-mute)',
                fontStyle: 'italic',
              }}>{e[2]}</div>
            </div>
          ))}

          {/* Note input */}
          <div style={{
            marginTop: 16, padding: '10px 12px',
            border: '0.5px dashed var(--ink-mute)', background: 'var(--paper-2)',
            fontFamily: 'var(--font-body)', fontSize: 12.5,
            color: 'var(--ink-faint)', fontStyle: 'italic', minHeight: 60,
          }}>+ Tambahkan catatan admin pada pengguna ini...</div>
        </div>
      </div>
    </AdminShell>
  );
}

Object.assign(window, { AdminShell, AdminDashboard, AdminUsers, AdminUserDetail });
