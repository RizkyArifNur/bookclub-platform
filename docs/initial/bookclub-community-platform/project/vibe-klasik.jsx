// Vibe 1 — Klasik: literary journal / antique newspaper.
// Dense, ornamental, drop caps, small-caps, hairline rules.

function KlasikIcon({ kind, size = 20, color = 'currentColor' }) {
  const s = size, c = color;
  const map = {
    home: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.3"><path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-7h-6v7H4a1 1 0 01-1-1v-9z"/></svg>,
    book: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.3"><path d="M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4V4zM20 4h-7a3 3 0 00-3 3v13a2 2 0 012-2h8V4z"/></svg>,
    cal: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.3"><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 9h18M8 3v4M16 3v4"/></svg>,
    pen: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.3"><path d="M14 4l6 6-11 11H3v-6L14 4z"/><path d="M13 5l6 6"/></svg>,
    user: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.3"><circle cx="12" cy="9" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></svg>,
    search: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.3"><circle cx="11" cy="11" r="6"/><path d="M20 20l-5-5"/></svg>,
    bell: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.3"><path d="M6 8a6 6 0 0112 0v5l2 3H4l2-3V8zM10 19a2 2 0 004 0"/></svg>,
    bookmark: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.3"><path d="M6 3h12v18l-6-4-6 4V3z"/></svg>,
    chat: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.3"><path d="M4 5h16v11H8l-4 4V5z"/></svg>,
    share: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.3"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8 11l8-4M8 13l8 4"/></svg>,
  };
  return map[kind] || null;
}

// Decorative fleuron — used as a section break ornament
function Fleuron({ color = '#1f1611', size = 18 }) {
  return (
    <svg width={size * 3} height={size} viewBox="0 0 60 20" style={{ display: 'block' }}>
      <line x1="0" y1="10" x2="22" y2="10" stroke={color} strokeWidth="0.5"/>
      <line x1="38" y1="10" x2="60" y2="10" stroke={color} strokeWidth="0.5"/>
      <path d="M30 4 Q33 7 30 10 Q27 7 30 4 M30 16 Q27 13 30 10 Q33 13 30 16" fill={color}/>
      <circle cx="30" cy="10" r="1.2" fill={color}/>
    </svg>
  );
}

// ─────────────────────────── HOME ───────────────────────────
function KlasikHome() {
  const { FEATURED, STORIES } = window.CONTENT;
  return (
    <div className="vibe-klasik" style={{
      width: '100%', minHeight: '100%', background: 'var(--paper)',
      paddingTop: 56, paddingBottom: 88, display: 'flex', flexDirection: 'column',
    }}>
      {/* Masthead */}
      <div style={{ padding: '12px 22px 0' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        }}>
          <span className="smallcaps">No. CXXIV</span>
          <span className="smallcaps">14 Mei 2026</span>
        </div>
        <div className="rule" style={{ marginTop: 8, marginBottom: 6 }} />
        <div className="masthead" style={{
          fontSize: 44, lineHeight: 1, textAlign: 'center', letterSpacing: '0.01em',
        }}>Pustaka</div>
        <div className="smallcaps" style={{ textAlign: 'center', marginTop: 4 }}>
          Bookclub Jepara &nbsp;·&nbsp; Sastra &amp; Komunitas
        </div>
        <div className="rule" style={{ marginTop: 8 }} />
        <div className="rule-thin" style={{ marginTop: 2 }} />
      </div>

      {/* Featured */}
      <div style={{ padding: '22px 22px 0' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10,
        }}>
          <span className="smallcaps" style={{ color: 'var(--brick)' }}>Tersaji Malam Ini</span>
          <span className="smallcaps">Cerita Pilihan</span>
        </div>

        <div style={{ display: 'flex', gap: 14 }}>
          <StoryCover title={FEATURED.title} author={FEATURED.author} width={88} height={124}
            palette={{ bg: '#8b3a2a', ink: '#f5e9d8', tag: '#e9b78f' }} />
          <div style={{ flex: 1 }}>
            <h1 className="masthead" style={{
              margin: 0, fontSize: 24, lineHeight: 1.05, fontWeight: 400,
              textWrap: 'balance', color: 'var(--ink)',
            }}>{FEATURED.title}</h1>
            <div className="smallcaps" style={{ marginTop: 8 }}>oleh {FEATURED.author}</div>
            <div style={{
              display: 'flex', gap: 10, marginTop: 6, fontFamily: 'var(--font-meta)',
              fontSize: 10, color: 'var(--ink-mute)',
            }}>
              <span>{FEATURED.readMin} mnt baca</span>
              <span>·</span>
              <span>{FEATURED.reactions} reaksi</span>
            </div>
          </div>
        </div>

        <p style={{
          marginTop: 14, marginBottom: 0,
          fontFamily: 'var(--font-body)', fontSize: 15.5, lineHeight: 1.5,
          color: 'var(--ink-soft)', textAlign: 'justify', hyphens: 'auto',
        }}>
          <span style={{
            fontFamily: 'var(--font-display)', fontSize: 44, lineHeight: 0.85,
            float: 'left', padding: '4px 6px 0 0', color: 'var(--brick)',
          }}>A</span>
          ku menulis ini dari sebuah bangku kayu di Pantai Bandengan, sore yang kelima sejak aku tiba di Jepara. Anginnya tidak seperti yang kuingat. Lebih hangat, mungkin lebih malas. Atau mungkin akulah yang berubah.
        </p>
        <div style={{
          marginTop: 12, fontFamily: 'var(--font-meta)', fontSize: 10,
          letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--brick)',
        }}>Lanjut membaca →</div>
      </div>

      {/* ornament */}
      <div style={{ display: 'flex', justifyContent: 'center', padding: '24px 0 18px' }}>
        <Fleuron />
      </div>

      {/* Lembaran Baru */}
      <div style={{ padding: '0 22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
          <span className="smallcaps" style={{ fontSize: 11 }}>Lembaran Baru</span>
          <span className="smallcaps">Lihat semua →</span>
        </div>
        <div className="rule-thin" style={{ marginBottom: 12 }} />
        {STORIES.map((s, i) => (
          <div key={s.id} style={{ display: 'flex', gap: 12, padding: '12px 0', borderTop: i === 0 ? 'none' : '0.5px solid var(--border)' }}>
            <div className="masthead" style={{
              fontSize: 22, color: 'var(--brick)', minWidth: 28, lineHeight: 1,
              fontStyle: 'italic',
            }}>{s.no}</div>
            <div style={{ flex: 1 }}>
              <div className="masthead" style={{ fontSize: 17, lineHeight: 1.15, color: 'var(--ink)' }}>{s.title}</div>
              <div className="smallcaps" style={{ marginTop: 4 }}>{s.author}</div>
              <div style={{
                marginTop: 6, fontFamily: 'var(--font-body)', fontSize: 13.5,
                lineHeight: 1.4, color: 'var(--ink-soft)', fontStyle: 'italic',
              }}>"{s.excerpt}"</div>
              <div style={{
                marginTop: 6, fontFamily: 'var(--font-meta)', fontSize: 9.5,
                color: 'var(--ink-mute)', letterSpacing: '0.04em',
              }}>{s.readMin} mnt baca &nbsp;·&nbsp; {s.reactions} reaksi &nbsp;·&nbsp; {s.comments} komentar</div>
            </div>
          </div>
        ))}
      </div>

      {/* footer rule */}
      <div style={{ padding: '24px 22px 0' }}>
        <div className="rule-thin" />
        <div className="smallcaps" style={{ textAlign: 'center', marginTop: 8 }}>
          Halaman 1 dari banyak
        </div>
      </div>

      {/* Bottom tab bar */}
      <KlasikTabBar active="home" />
    </div>
  );
}

function KlasikTabBar({ active = 'home' }) {
  // 5 slots; the middle one is the compose action (raised, brick).
  // "Rak" is reached from your own profile or another member's page, so
  // it's intentionally not in the global nav.
  const tabs = [
    { id: 'home',   icon: 'home',   label: 'Beranda' },
    { id: 'search', icon: 'search', label: 'Jelajah' },
    { id: 'write',  icon: 'pen',    label: 'Tulis', primary: true },
    { id: 'events', icon: 'cal',    label: 'Acara' },
    { id: 'me',     icon: 'user',   label: 'Saya' },
  ];
  return (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0,
      background: 'var(--paper)',
      borderTop: '0.5px solid var(--ink)',
      padding: '8px 8px 22px',
      display: 'flex', justifyContent: 'space-around', alignItems: 'center',
      fontFamily: 'var(--font-meta)',
    }}>
      {tabs.map(t => t.primary ? (
        <div key={t.id} style={{
          flex: 1, display: 'flex', justifyContent: 'center',
        }}>
          <div style={{
            width: 46, height: 46, borderRadius: '50%', background: 'var(--brick)',
            color: '#f5e9d8', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(139,58,42,0.35)',
            border: '2px solid var(--paper)',
            marginTop: -22,
          }}>
            <KlasikIcon kind={t.icon} size={20} color="#f5e9d8" />
          </div>
        </div>
      ) : (
        <div key={t.id} style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
          color: t.id === active ? 'var(--brick)' : 'var(--ink-mute)',
          flex: 1,
        }}>
          <KlasikIcon kind={t.icon} size={20} />
          <div style={{
            fontSize: 9, letterSpacing: '0.08em', textTransform: 'uppercase',
          }}>{t.label}</div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────── STORY DETAIL ───────────────────────────
function KlasikStory() {
  const { FEATURED, COMMENTS } = window.CONTENT;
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
        <span className="smallcaps" style={{ fontSize: 10 }}>← Kembali</span>
        <span className="masthead" style={{ fontSize: 14, letterSpacing: '0.04em' }}>Pustaka</span>
        <div style={{ display: 'flex', gap: 12 }}>
          <KlasikIcon kind="bookmark" size={16} color="var(--ink-soft)" />
          <KlasikIcon kind="share" size={16} color="var(--ink-soft)" />
        </div>
      </div>
      <div className="rule-thin" style={{ margin: '0 18px' }} />

      {/* Title block */}
      <div style={{ padding: '24px 22px 0', textAlign: 'center' }}>
        <div className="smallcaps" style={{ color: 'var(--brick)' }}>Cerpen · Memoar</div>
        <h1 className="masthead" style={{
          marginTop: 8, marginBottom: 8,
          fontSize: 30, lineHeight: 1.05, textWrap: 'balance',
        }}>{FEATURED.title}</h1>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Fleuron size={14} />
        </div>
        <div className="smallcaps" style={{ marginTop: 8 }}>
          oleh <span style={{ color: 'var(--ink)' }}>{FEATURED.author}</span> &nbsp;·&nbsp; {FEATURED.date}
        </div>
        <div style={{
          marginTop: 6, fontFamily: 'var(--font-meta)', fontSize: 10,
          color: 'var(--ink-mute)', letterSpacing: '0.05em',
        }}>{FEATURED.readMin} menit baca &nbsp;·&nbsp; {FEATURED.reactions} reaksi</div>
      </div>

      {/* Section marker */}
      <div style={{ padding: '24px 22px 0', textAlign: 'center' }}>
        <span className="masthead" style={{
          fontSize: 13, color: 'var(--brick)', letterSpacing: '0.25em',
        }}>I</span>
      </div>

      {/* Body */}
      <div style={{ padding: '14px 22px 0', fontFamily: 'var(--font-body)' }}>
        {FEATURED.body.map((b, i) => {
          if (b.kind === 'h2') {
            return (
              <div key={i} style={{ textAlign: 'center', padding: '14px 0 4px' }}>
                <span className="masthead" style={{
                  fontSize: 13, color: 'var(--brick)', letterSpacing: '0.25em',
                }}>{b.text}</span>
              </div>
            );
          }
          if (b.kind === 'highlight') {
            return (
              <div key={i} style={{ position: 'relative', margin: '10px 0' }}>
                <span style={{
                  background: 'linear-gradient(180deg, transparent 55%, #e9d8a7 55%, #e9d8a7 92%, transparent 92%)',
                  fontFamily: 'var(--font-body)', fontStyle: 'italic',
                  fontSize: 16.5, lineHeight: 1.55, color: 'var(--ink)',
                  boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone',
                  padding: '0 2px',
                }}>{b.text}</span>
                {/* margin note indicator */}
                <div style={{
                  position: 'absolute', right: -14, top: 0,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                }}>
                  <div style={{
                    width: 20, height: 20, borderRadius: '50%',
                    background: 'var(--brick)', color: '#f5e9d8',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 10, fontFamily: 'var(--font-meta)', fontWeight: 500,
                  }}>{b.comments}</div>
                </div>
              </div>
            );
          }
          // first paragraph drop cap
          if (i === 0) {
            return (
              <p key={i} style={{
                margin: '0 0 14px', fontSize: 16, lineHeight: 1.55,
                color: 'var(--ink-soft)', textAlign: 'justify', hyphens: 'auto',
              }}>
                <span style={{
                  fontFamily: 'var(--font-display)', fontSize: 56, lineHeight: 0.85,
                  float: 'left', padding: '6px 8px 0 0', color: 'var(--brick)',
                }}>{b.text[0]}</span>
                {b.text.slice(1)}
              </p>
            );
          }
          return (
            <p key={i} style={{
              margin: '0 0 14px', fontSize: 16, lineHeight: 1.55,
              color: 'var(--ink-soft)', textAlign: 'justify', hyphens: 'auto',
              textIndent: 24,
            }}>{b.text}</p>
          );
        })}
      </div>

      {/* Reactions strip */}
      <div style={{ padding: '14px 22px 0' }}>
        <div className="rule-thin" />
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '12px 0',
        }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{
              fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--brick)',
            }}>❦</span>
            <span style={{ fontFamily: 'var(--font-meta)', fontSize: 11 }}>
              {FEATURED.reactions} apresiasi
            </span>
          </div>
          <div style={{ display: 'flex', gap: 14 }}>
            <KlasikIcon kind="chat" size={16} color="var(--ink-soft)" />
            <KlasikIcon kind="bookmark" size={16} color="var(--ink-soft)" />
            <KlasikIcon kind="share" size={16} color="var(--ink-soft)" />
          </div>
        </div>
        <div className="rule-thin" />
      </div>

      {/* Sorotan / Comments on highlight */}
      <div style={{ padding: '18px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 12 }}>
          Sorotan pembaca &nbsp;·&nbsp; pada satu kalimat
        </div>
        {COMMENTS.map((c, i) => (
          <div key={c.id} style={{
            display: 'flex', gap: 10, padding: '10px 0',
            borderTop: i === 0 ? 'none' : '0.5px solid var(--border)',
          }}>
            <Avatar name={c.name} size={28} />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{
                  fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--ink)',
                }}>{c.name}</span>
                <span style={{
                  fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-faint)',
                }}>{c.when}</span>
              </div>
              <div style={{
                marginTop: 3, fontFamily: 'var(--font-body)', fontSize: 13.5,
                lineHeight: 1.45, color: 'var(--ink-soft)', fontStyle: 'italic',
              }}>"{c.text}"</div>
            </div>
          </div>
        ))}
      </div>

      <KlasikTabBar active="" />
    </div>
  );
}

Object.assign(window, { KlasikHome, KlasikStory });
