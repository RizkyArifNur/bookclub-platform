// Klasik — Social: Search, Bookshelf (others'), Profile (own), Notifications

// ─────────────────────────── SEARCH / EXPLORE ───────────────────────────
function KlasikSearch() {
  const { STORIES } = window.CONTENT;
  const trendingTags = ['Memoar Jepara', 'Karimunjawa', 'Pram', 'Kartini', 'Cerpen', 'Puisi Senja', 'Sejarah Kota'];
  const members = [
    { name: 'Ratna Galuh', from: 'Bangsri', books: 23 },
    { name: 'Bayu Pramudita', from: 'Tahunan', books: 41 },
    { name: 'Wira Anggara', from: 'Mlonggo', books: 17 },
  ];

  return (
    <div className="vibe-klasik" style={{
      width: '100%', minHeight: '100%', background: 'var(--paper)',
      paddingTop: 56, paddingBottom: 88,
    }}>
      {/* Header */}
      <div style={{ padding: '14px 22px 0' }}>
        <h1 className="masthead" style={{
          margin: 0, fontSize: 30, lineHeight: 1,
        }}>Jelajah</h1>
        <div className="rule" style={{ marginTop: 8 }} />
      </div>

      {/* Search input */}
      <div style={{ padding: '14px 22px 0' }}>
        <div style={{
          border: '0.5px solid var(--ink)',
          padding: '10px 12px',
          display: 'flex', alignItems: 'center', gap: 10,
          background: 'var(--paper-2)',
        }}>
          <KlasikIcon kind="search" size={16} color="var(--ink-mute)" />
          <span style={{
            flex: 1, fontFamily: 'var(--font-body)', fontSize: 14,
            color: 'var(--ink-faint)', fontStyle: 'italic',
          }}>Cari cerita, anggota, atau buku...</span>
          <span className="smallcaps" style={{ fontSize: 9, color: 'var(--brick)' }}>Filter</span>
        </div>
      </div>

      {/* Recent searches */}
      <div style={{ padding: '20px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 10 }}>Pencarian Terakhir</div>
        {[
          'pram bumi manusia',
          'cerpen tahunan',
          'puisi pantai bandengan',
        ].map((q, i) => (
          <div key={q} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '10px 0',
            borderTop: i === 0 ? '0.5px solid var(--border)' : 'none',
            borderBottom: '0.5px solid var(--border)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <KlasikIcon kind="search" size={14} color="var(--ink-mute)" />
              <span style={{
                fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--ink-soft)',
              }}>{q}</span>
            </div>
            <span style={{
              fontFamily: 'var(--font-meta)', fontSize: 14, color: 'var(--ink-faint)',
            }}>×</span>
          </div>
        ))}
      </div>

      {/* Trending tags */}
      <div style={{ padding: '24px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 10 }}>Sedang Dibicarakan</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {trendingTags.map((t, i) => (
            <div key={t} style={{
              padding: '6px 10px',
              border: '0.5px solid var(--ink-mute)',
              fontFamily: 'var(--font-meta)', fontSize: 10.5,
              color: 'var(--ink-soft)',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              <span style={{ color: 'var(--brick)' }}>#</span>
              {t}
            </div>
          ))}
        </div>
      </div>

      {/* Pilihan kurator */}
      <div style={{ padding: '28px 22px 0' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          marginBottom: 12,
        }}>
          <span className="smallcaps">Pilihan Kurator</span>
          <span className="smallcaps" style={{ color: 'var(--brick)' }}>Lihat semua →</span>
        </div>
        <div className="rule-thin" style={{ marginBottom: 0 }} />
        {STORIES.slice(0, 3).map((s, i) => (
          <div key={s.id} style={{
            display: 'flex', gap: 10, padding: '12px 0',
            borderBottom: '0.5px solid var(--border)',
          }}>
            <StoryCover title={s.title} author={s.author} width={48} height={66} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="masthead" style={{
                fontSize: 15, lineHeight: 1.15, color: 'var(--ink)',
              }}>{s.title}</div>
              <div className="smallcaps" style={{ marginTop: 4, fontSize: 9 }}>{s.author}</div>
              <div style={{
                marginTop: 4, fontFamily: 'var(--font-meta)', fontSize: 9.5,
                color: 'var(--ink-mute)',
              }}>{s.readMin} mnt · {s.reactions} reaksi</div>
            </div>
          </div>
        ))}
      </div>

      {/* Anggota baru */}
      <div style={{ padding: '24px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 10 }}>Anggota Baru di Sekitarmu</div>
        {members.map((m, i) => (
          <div key={m.name} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '10px 0',
            borderTop: i === 0 ? '0.5px solid var(--border)' : 'none',
            borderBottom: '0.5px solid var(--border)',
          }}>
            <Avatar name={m.name} size={36} />
            <div style={{ flex: 1 }}>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 15, color: 'var(--ink)',
              }}>{m.name}</div>
              <div style={{
                fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-mute)',
              }}>{m.from} · {m.books} buku</div>
            </div>
            <div style={{
              padding: '5px 10px', border: '0.5px solid var(--ink)',
              fontFamily: 'var(--font-meta)', fontSize: 9.5,
              letterSpacing: '0.06em', textTransform: 'uppercase',
            }}>Ikuti</div>
          </div>
        ))}
      </div>

      <KlasikTabBar active="search" />
    </div>
  );
}

// ─────────────────────────── BOOKSHELF (other's) ───────────────────────────
function KlasikBookshelf() {
  const member = {
    name: 'Ratna Galuh',
    bio: '"Membaca lambat itu pilihan, bukan kekurangan."',
    from: 'Bangsri, Jepara',
    joined: 'Anggota sejak Feb 2024',
    stats: { stories: 8, books: 23, events: 14 },
  };
  const shelf = [
    { t: 'Bumi Manusia', a: 'Pramoedya', y: '2024', rating: 5 },
    { t: 'Cantik Itu Luka', a: 'Eka Kurniawan', y: '2024', rating: 5 },
    { t: 'Laut Bercerita', a: 'Leila S. Chudori', y: '2024', rating: 4 },
    { t: 'Saman', a: 'Ayu Utami', y: '2023', rating: 4 },
    { t: 'Saksi Mata', a: 'Suparto Brata', y: '2023', rating: 3 },
    { t: 'Para Priyayi', a: 'Umar Kayam', y: '2023', rating: 4 },
    { t: 'Burung Manyar', a: 'Mangunwijaya', y: '2023', rating: 5 },
    { t: 'Olenka', a: 'Budi Darma', y: '2022', rating: 3 },
    { t: 'Anak Semua Bangsa', a: 'Pramoedya', y: '2022', rating: 5 },
  ];

  return (
    <div className="vibe-klasik" style={{
      width: '100%', minHeight: '100%', background: 'var(--paper)',
      paddingTop: 56, paddingBottom: 88,
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '10px 18px 8px',
      }}>
        <span className="smallcaps" style={{ fontSize: 10 }}>← Kembali</span>
        <span className="masthead" style={{ fontSize: 14 }}>Rak Anggota</span>
        <span className="smallcaps" style={{ fontSize: 10 }}>···</span>
      </div>
      <div className="rule-thin" style={{ margin: '0 18px' }} />

      {/* Member identity card */}
      <div style={{ padding: '20px 22px 0', textAlign: 'center' }}>
        <Avatar name={member.name} size={72} />
        <h1 className="masthead" style={{
          margin: '12px 0 0', fontSize: 24, lineHeight: 1.1,
        }}>{member.name}</h1>
        <div className="smallcaps" style={{ marginTop: 4 }}>{member.from}</div>
        <p style={{
          margin: '10px 0 0', fontFamily: 'var(--font-body)', fontSize: 14,
          fontStyle: 'italic', color: 'var(--ink-soft)', textWrap: 'balance',
        }}>{member.bio}</p>
        <div style={{
          marginTop: 4, fontFamily: 'var(--font-meta)', fontSize: 9.5,
          color: 'var(--ink-faint)',
        }}>{member.joined}</div>

        {/* Stats */}
        <div style={{
          marginTop: 18, display: 'flex', justifyContent: 'center', gap: 24,
        }}>
          {[
            ['Cerita', member.stats.stories],
            ['Rak', member.stats.books],
            ['Acara', member.stats.events],
          ].map(([label, n]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div className="masthead" style={{ fontSize: 22, lineHeight: 1 }}>{n}</div>
              <div className="smallcaps" style={{ marginTop: 4, fontSize: 9 }}>{label}</div>
            </div>
          ))}
        </div>

        <div style={{
          marginTop: 18, display: 'inline-block',
          padding: '8px 18px', background: 'var(--ink)', color: 'var(--paper-3)',
          fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.08em',
          textTransform: 'uppercase',
        }}>+ Ikuti</div>
      </div>

      {/* Tabs */}
      <div style={{
        margin: '24px 22px 0', display: 'flex',
        borderBottom: '0.5px solid var(--ink)',
      }}>
        {[
          { t: 'Rak Baca', active: true, n: 23 },
          { t: 'Cerita', active: false, n: 8 },
          { t: 'Acara', active: false, n: 14 },
        ].map(tab => (
          <div key={tab.t} style={{
            flex: 1, padding: '10px 0', textAlign: 'center',
            borderBottom: tab.active ? '2px solid var(--brick)' : 'none',
            marginBottom: -1,
          }}>
            <div className="masthead" style={{
              fontSize: 14,
              color: tab.active ? 'var(--brick)' : 'var(--ink-mute)',
            }}>{tab.t}</div>
            <div className="smallcaps" style={{ fontSize: 9, marginTop: 2 }}>{tab.n}</div>
          </div>
        ))}
      </div>

      {/* Shelf as physical bookshelf */}
      <div style={{ padding: '22px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 10 }}>2024 · 9 buku</div>
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14,
          paddingBottom: 16, borderBottom: '2px solid var(--ink)',
        }}>
          {shelf.slice(0, 3).map((b, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <StoryCover title={b.t} author={b.a} width={96} height={138}
                palette={COVER_PALETTES[(i * 3 + 1) % COVER_PALETTES.length]} />
              <div style={{
                fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--brick)',
                letterSpacing: '0.04em',
              }}>{'★'.repeat(b.rating)}{'☆'.repeat(5 - b.rating)}</div>
            </div>
          ))}
        </div>

        <div className="smallcaps" style={{ marginTop: 18, marginBottom: 10 }}>2023 · 8 buku</div>
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14,
          paddingBottom: 16, borderBottom: '2px solid var(--ink)',
        }}>
          {shelf.slice(3, 6).map((b, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <StoryCover title={b.t} author={b.a} width={96} height={138}
                palette={COVER_PALETTES[(i * 2 + 3) % COVER_PALETTES.length]} />
              <div style={{
                fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--brick)',
              }}>{'★'.repeat(b.rating)}{'☆'.repeat(5 - b.rating)}</div>
            </div>
          ))}
        </div>

        <div className="smallcaps" style={{ marginTop: 18, marginBottom: 10 }}>2022 · 6 buku</div>
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14,
        }}>
          {shelf.slice(6, 9).map((b, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <StoryCover title={b.t} author={b.a} width={96} height={138}
                palette={COVER_PALETTES[(i + 5) % COVER_PALETTES.length]} />
              <div style={{
                fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--brick)',
              }}>{'★'.repeat(b.rating)}{'☆'.repeat(5 - b.rating)}</div>
            </div>
          ))}
        </div>
      </div>

      <KlasikTabBar active="" />
    </div>
  );
}

// ─────────────────────────── PROFILE (own) ───────────────────────────
function KlasikProfile() {
  const { STORIES } = window.CONTENT;
  return (
    <div className="vibe-klasik" style={{
      width: '100%', minHeight: '100%', background: 'var(--paper)',
      paddingTop: 56, paddingBottom: 88,
    }}>
      {/* Top chrome */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '10px 18px 8px',
      }}>
        <span className="smallcaps" style={{ fontSize: 10 }}>Saya</span>
        <span className="masthead" style={{ fontSize: 14 }}>Pustaka</span>
        <span className="smallcaps" style={{ fontSize: 10 }}>⚙ Pengaturan</span>
      </div>
      <div className="rule-thin" style={{ margin: '0 18px' }} />

      {/* Identity */}
      <div style={{ padding: '22px 22px 0', textAlign: 'center' }}>
        <Avatar name="Tiyas Aria" size={88} />
        <h1 className="masthead" style={{
          margin: '12px 0 0', fontSize: 28, lineHeight: 1,
        }}>Tiyas Aria</h1>
        <div className="smallcaps" style={{ marginTop: 4 }}>Mlonggo, Jepara</div>
        <p style={{
          margin: '10px 0 0', fontFamily: 'var(--font-body)', fontSize: 14,
          fontStyle: 'italic', color: 'var(--ink-soft)', textWrap: 'balance',
        }}>"Aku menulis untuk mengingat. Aku mengingat agar lebih lembut."</p>

        {/* Stats */}
        <div style={{
          marginTop: 18, display: 'flex', justifyContent: 'center', gap: 30,
        }}>
          {[['Cerita', 6], ['Rak', 18], ['Pengikut', 47]].map(([l, n]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div className="masthead" style={{ fontSize: 24, lineHeight: 1 }}>{n}</div>
              <div className="smallcaps" style={{ marginTop: 4, fontSize: 9 }}>{l}</div>
            </div>
          ))}
        </div>

        <div style={{
          marginTop: 18, display: 'flex', gap: 8, justifyContent: 'center',
        }}>
          <div style={{
            padding: '8px 16px', border: '0.5px solid var(--ink)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase', color: 'var(--ink)',
          }}>Sunting profil</div>
          <div style={{
            padding: '8px 16px', background: 'var(--ink)', color: 'var(--paper-3)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}>+ Tulis Cerita</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        margin: '24px 22px 0', display: 'flex',
        borderBottom: '0.5px solid var(--ink)',
      }}>
        {[
          { t: 'Cerita', active: true, n: 6 },
          { t: 'Rak Baca', active: false, n: 18 },
          { t: 'Disukai', active: false, n: 92 },
        ].map(tab => (
          <div key={tab.t} style={{
            flex: 1, padding: '10px 0', textAlign: 'center',
            borderBottom: tab.active ? '2px solid var(--brick)' : 'none',
            marginBottom: -1,
          }}>
            <div className="masthead" style={{
              fontSize: 14,
              color: tab.active ? 'var(--brick)' : 'var(--ink-mute)',
            }}>{tab.t}</div>
            <div className="smallcaps" style={{ fontSize: 9, marginTop: 2 }}>{tab.n}</div>
          </div>
        ))}
      </div>

      {/* Stories list */}
      <div style={{ padding: '14px 22px 0' }}>
        {[
          { id: 'm1', no: '01', title: 'Surat dari Pantai Bandengan', date: '14 Mei 2026', reactions: 124, comments: 18, status: 'Terbit' },
          { id: 'm2', no: '02', title: 'Hujan di Tahunan, 1998', date: '02 Apr 2026', reactions: 88, comments: 12, status: 'Terbit' },
          { id: 'm3', no: '03', title: 'Tentang Kakek dan Pohon Cengkeh', date: '18 Mar 2026', reactions: 56, comments: 7, status: 'Terbit' },
          { id: 'm4', no: '—', title: 'Catatan kosong untuk Karimunjawa', date: 'Belum terbit', reactions: 0, comments: 0, status: 'Draf' },
        ].map((s, i) => (
          <div key={s.id} style={{
            display: 'flex', gap: 12, padding: '14px 0',
            borderTop: '0.5px solid var(--border)',
          }}>
            <div className="masthead" style={{
              fontSize: 22, color: s.status === 'Draf' ? 'var(--ink-faint)' : 'var(--brick)',
              minWidth: 24, lineHeight: 1, fontStyle: 'italic',
            }}>{s.no}</div>
            <div style={{ flex: 1 }}>
              <div className="masthead" style={{
                fontSize: 16, lineHeight: 1.15,
                color: s.status === 'Draf' ? 'var(--ink-mute)' : 'var(--ink)',
                fontStyle: s.status === 'Draf' ? 'italic' : 'normal',
              }}>{s.title}</div>
              <div style={{
                marginTop: 4, fontFamily: 'var(--font-meta)', fontSize: 9.5,
                color: 'var(--ink-mute)',
              }}>{s.date} · {s.status === 'Draf' ? 'belum terbit' : `${s.reactions} reaksi · ${s.comments} komentar`}</div>
            </div>
            <span className="smallcaps" style={{ fontSize: 9, alignSelf: 'flex-start' }}>···</span>
          </div>
        ))}
      </div>

      <KlasikTabBar active="me" />
    </div>
  );
}

// ─────────────────────────── NOTIFICATIONS ───────────────────────────
function KlasikNotifications() {
  const notes = [
    { when: 'Baru saja', who: 'Ranti Saraswati', action: 'menyorot satu kalimat di', target: 'Surat dari Pantai Bandengan', unread: true, kind: 'highlight' },
    { when: '2 jam', who: 'Bayu Pramudita', action: 'memberi reaksi pada', target: 'Hujan di Tahunan, 1998', unread: true, kind: 'react' },
    { when: '5 jam', who: 'Admin Klub', action: 'mengingatkan acara', target: 'Diskusi "Bumi Manusia" — Sabtu 31 Mei', unread: true, kind: 'event' },
    { when: 'Kemarin', who: 'Galuh Wijaya', action: 'membalas komentarmu di', target: 'Catatan Kecil dari Pulau Panjang', unread: false, kind: 'reply' },
    { when: '2 hari', who: 'Wira Anggara', action: 'mulai mengikutimu', target: '', unread: false, kind: 'follow' },
    { when: '3 hari', who: 'Mbak Yuli', action: 'menyorot 3 kalimat di', target: 'Surat dari Pantai Bandengan', unread: false, kind: 'highlight' },
    { when: '4 hari', who: 'Ratna Galuh', action: 'menerbitkan cerita baru', target: 'Malam Tanpa Bulan di Karimunjawa', unread: false, kind: 'new' },
    { when: '1 mgg', who: 'Admin Klub', action: 'acara baru dibuka', target: 'Bedah puisi Sapardi — 07 Jun', unread: false, kind: 'event' },
  ];

  const kindGlyph = {
    highlight: '✎', react: '❦', event: '✦', reply: '↩', follow: '◉', new: '▸',
  };

  return (
    <div className="vibe-klasik" style={{
      width: '100%', minHeight: '100%', background: 'var(--paper)',
      paddingTop: 56, paddingBottom: 88,
    }}>
      {/* Header */}
      <div style={{ padding: '14px 22px 0' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        }}>
          <span className="smallcaps">Kabar Hari Ini</span>
          <span className="smallcaps" style={{ color: 'var(--brick)' }}>Tandai dibaca</span>
        </div>
        <div className="rule" style={{ marginTop: 6, marginBottom: 6 }} />
        <h1 className="masthead" style={{
          margin: 0, fontSize: 30, lineHeight: 1, textAlign: 'center',
        }}>Notifikasi</h1>
        <div className="rule-thin" style={{ marginTop: 8 }} />
      </div>

      {/* Filter row */}
      <div className="noscroll" style={{
        padding: '14px 22px 0',
        display: 'flex', gap: 8, overflowX: 'auto',
      }}>
        {['Semua · 8', 'Belum dibaca · 3', 'Sorotan', 'Acara', 'Reaksi'].map((t, i) => (
          <div key={t} style={{
            padding: '5px 10px',
            background: i === 0 ? 'var(--ink)' : 'transparent',
            color: i === 0 ? 'var(--paper-3)' : 'var(--ink-soft)',
            border: i === 0 ? 'none' : '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 10,
            whiteSpace: 'nowrap',
          }}>{t}</div>
        ))}
      </div>

      {/* Notes list */}
      <div style={{ padding: '14px 22px 0' }}>
        {notes.map((n, i) => (
          <div key={i} style={{
            display: 'flex', gap: 12, padding: '14px 0',
            borderBottom: '0.5px solid var(--border)',
            position: 'relative',
          }}>
            {n.unread && (
              <div style={{
                position: 'absolute', left: -10, top: 24,
                width: 5, height: 5, borderRadius: 3, background: 'var(--brick)',
              }} />
            )}
            <Avatar name={n.who} size={36} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontFamily: 'var(--font-body)', fontSize: 13.5, lineHeight: 1.4,
                color: 'var(--ink-soft)',
              }}>
                <span style={{
                  fontFamily: 'var(--font-display)', color: 'var(--ink)',
                }}>{n.who}</span>{' '}{n.action}{' '}
                {n.target && (
                  <span style={{
                    fontFamily: 'var(--font-display)', color: 'var(--ink)', fontStyle: 'italic',
                  }}>"{n.target}"</span>
                )}
              </div>
              <div style={{
                marginTop: 4, fontFamily: 'var(--font-meta)', fontSize: 9.5,
                color: 'var(--ink-faint)', letterSpacing: '0.04em',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <span style={{ color: 'var(--brick)' }}>{kindGlyph[n.kind]}</span>
                {n.when}
              </div>
            </div>
          </div>
        ))}
      </div>

      <KlasikTabBar active="" />
    </div>
  );
}

Object.assign(window, { KlasikSearch, KlasikBookshelf, KlasikProfile, KlasikNotifications });
