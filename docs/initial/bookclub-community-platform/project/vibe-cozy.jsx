// Vibe 3 — Cozy: warm rounded cards, friendly, intimate.

function CozyIcon({ kind, size = 22, color = 'currentColor', fill = 'none', stroke = 1.6 }) {
  const s = size, c = color;
  const map = {
    home: <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round"><path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-7h-6v7H4a1 1 0 01-1-1v-9z"/></svg>,
    book: <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round"><path d="M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4V4zM20 4h-7a3 3 0 00-3 3v13a2 2 0 012-2h8V4z"/></svg>,
    cal: <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>,
    pen: <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round"><path d="M14 4l6 6-11 11H3v-6L14 4z"/></svg>,
    user: <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round"><circle cx="12" cy="9" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></svg>,
    search: <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round"><circle cx="11" cy="11" r="6"/><path d="M20 20l-5-5"/></svg>,
    bell: <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round"><path d="M6 8a6 6 0 0112 0v5l2 3H4l2-3V8zM10 19a2 2 0 004 0"/></svg>,
    back: <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round"><path d="M14 6l-6 6 6 6"/></svg>,
    heart: <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round"><path d="M12 21s-7-4.5-9-9.5C2 8 4 5 7 5c2 0 4 1.5 5 3 1-1.5 3-3 5-3 3 0 5 3 4 6.5-2 5-9 9.5-9 9.5z"/></svg>,
    chat: <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round"><path d="M21 12a7 7 0 01-7 7H8l-5 3 1.5-5A7 7 0 014 12a7 7 0 017-7h3a7 7 0 017 7z"/></svg>,
    bookmark: <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round"><path d="M6 3h12v18l-6-4-6 4V3z"/></svg>,
    share: <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round"><path d="M4 12v6a2 2 0 002 2h12a2 2 0 002-2v-6M16 6l-4-4-4 4M12 2v14"/></svg>,
    dots: <svg width={s} height={s} viewBox="0 0 24 24" fill={c}><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>,
    pin: <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round"><path d="M12 21s7-7 7-12a7 7 0 10-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>,
  };
  return map[kind] || null;
}

// ─────────────────────────── HOME ───────────────────────────
function CozyHome() {
  const { FEATURED, STORIES } = window.CONTENT;
  return (
    <div className="vibe-cozy" style={{
      width: '100%', minHeight: '100%',
      paddingTop: 56, paddingBottom: 90,
    }}>
      {/* Greeting header */}
      <div style={{
        padding: '14px 20px 8px',
        display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <Avatar name="Tiyas Aria" size={42} />
        <div style={{ flex: 1 }}>
          <div style={{
            fontFamily: 'var(--font-meta)', fontSize: 10.5,
            color: 'var(--ink-mute)', letterSpacing: '0.04em',
          }}>SELAMAT SORE</div>
          <div className="display" style={{ fontSize: 18, lineHeight: 1.1 }}>
            Halo, Tiyas
          </div>
        </div>
        <div style={{
          width: 42, height: 42, borderRadius: '50%',
          background: 'var(--paper-2)', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          border: '1px solid var(--border-2)',
        }}>
          <CozyIcon kind="bell" size={18} color="var(--ink-soft)" stroke={1.5} />
        </div>
      </div>

      {/* Search pill */}
      <div style={{ padding: '8px 20px 0' }}>
        <div style={{
          background: 'var(--paper-2)', borderRadius: 999,
          padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 10,
          border: '1px solid var(--border-2)',
        }}>
          <CozyIcon kind="search" size={16} color="var(--ink-mute)" stroke={1.6} />
          <span style={{
            fontFamily: 'var(--font-body)', fontSize: 14,
            color: 'var(--ink-faint)', fontStyle: 'italic',
          }}>Cari cerita, anggota, atau buku...</span>
        </div>
      </div>

      {/* Tags row */}
      <div className="noscroll" style={{
        padding: '14px 20px 8px',
        display: 'flex', gap: 8, overflowX: 'auto',
      }}>
        {['Semua', 'Cerpen', 'Puisi', 'Memoar', 'Esai', 'Sejarah'].map((t, i) => (
          <div key={t} style={{
            padding: '7px 14px', borderRadius: 999, whiteSpace: 'nowrap',
            background: i === 0 ? 'var(--brick)' : 'var(--paper-2)',
            color: i === 0 ? 'var(--paper-3)' : 'var(--ink-soft)',
            fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.03em',
            border: i === 0 ? 'none' : '1px solid var(--border-2)',
          }}>{t}</div>
        ))}
      </div>

      {/* Featured card */}
      <div style={{ padding: '10px 20px 0' }}>
        <div className="card-soft" style={{
          padding: 16, position: 'relative',
        }}>
          <div style={{ display: 'flex', gap: 14 }}>
            <StoryCover title={FEATURED.title} author={FEATURED.author} width={84} height={120}
              palette={{ bg: '#8b3a2a', ink: '#f5e9d8', tag: '#e9b78f' }}
              font="'Newsreader', Georgia, serif" />
            <div style={{ flex: 1, paddingTop: 2 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <span style={{
                  width: 6, height: 6, borderRadius: 3, background: 'var(--brick)',
                }} />
                <span style={{
                  fontFamily: 'var(--font-meta)', fontSize: 9.5,
                  color: 'var(--brick)', letterSpacing: '0.08em', textTransform: 'uppercase',
                }}>Cerita Pilihan</span>
              </div>
              <div className="display" style={{
                fontSize: 19, lineHeight: 1.15, textWrap: 'balance',
              }}>{FEATURED.title}</div>
              <div style={{
                marginTop: 8, display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <Avatar name={FEATURED.author} size={18} />
                <span style={{
                  fontFamily: 'var(--font-body)', fontSize: 12.5,
                  color: 'var(--ink-soft)',
                }}>{FEATURED.author}</span>
              </div>
              <div style={{
                marginTop: 8, display: 'flex', gap: 12,
                fontFamily: 'var(--font-meta)', fontSize: 10.5,
                color: 'var(--ink-mute)',
              }}>
                <span>♡ {FEATURED.reactions}</span>
                <span>💬 {FEATURED.comments}</span>
                <span>{FEATURED.readMin} min</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section: Cerita baru minggu ini */}
      <div style={{ padding: '24px 20px 0' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          marginBottom: 14,
        }}>
          <div>
            <div className="display" style={{ fontSize: 20 }}>Cerita baru minggu ini</div>
            <div style={{
              fontFamily: 'var(--font-body)', fontSize: 12.5,
              color: 'var(--ink-mute)', fontStyle: 'italic', marginTop: 2,
            }}>4 tulisan dari teman-teman Jepara</div>
          </div>
          <span style={{
            fontFamily: 'var(--font-meta)', fontSize: 10.5,
            color: 'var(--brick)', letterSpacing: '0.04em',
          }}>Semua →</span>
        </div>

        {STORIES.slice(0, 3).map((s, i) => (
          <div key={s.id} className="card-soft" style={{
            padding: 14, marginBottom: 10,
            display: 'flex', gap: 12, alignItems: 'flex-start',
          }}>
            <StoryCover title={s.title} author={s.author} width={56} height={78}
              font="'Newsreader', Georgia, serif" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="display" style={{
                fontSize: 16, lineHeight: 1.2, textWrap: 'balance',
              }}>{s.title}</div>
              <div style={{
                marginTop: 4, fontFamily: 'var(--font-body)', fontSize: 12,
                color: 'var(--ink-mute)',
              }}>{s.author} · {s.readMin} min</div>
              <div style={{
                marginTop: 6, fontFamily: 'var(--font-body)', fontSize: 12.5,
                lineHeight: 1.4, color: 'var(--ink-soft)',
                display: '-webkit-box', WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical', overflow: 'hidden',
              }}>{s.excerpt}</div>
              <div style={{
                marginTop: 8, display: 'flex', gap: 8,
              }}>
                {s.tags.slice(0, 2).map(t => (
                  <span key={t} style={{
                    padding: '3px 9px', borderRadius: 999,
                    background: 'var(--brick-tint)', color: 'var(--brick-deep)',
                    fontFamily: 'var(--font-meta)', fontSize: 9.5,
                    letterSpacing: '0.02em',
                  }}>{t}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Event card */}
      <div style={{ padding: '20px 20px 0' }}>
        <div className="card-soft" style={{
          background: '#2d4a3e', color: '#e7d9b4', padding: 18,
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', top: -20, right: -20, width: 100, height: 100,
            borderRadius: '50%', background: 'rgba(255,255,255,0.04)',
          }} />
          <div style={{
            fontFamily: 'var(--font-meta)', fontSize: 10, color: '#9bb5a2',
            letterSpacing: '0.08em', textTransform: 'uppercase',
          }}>Acara minggu ini</div>
          <div className="display" style={{
            fontSize: 19, marginTop: 8, lineHeight: 1.15, color: '#f5e9d8',
            textWrap: 'balance',
          }}>Diskusi "Bumi Manusia"</div>
          <div style={{
            marginTop: 14, display: 'flex', alignItems: 'center', gap: 6,
            fontFamily: 'var(--font-body)', fontSize: 13,
          }}>
            <CozyIcon kind="cal" size={14} color="#9bb5a2" stroke={1.5} />
            Sabtu, 31 Mei · 15.30
          </div>
          <div style={{
            marginTop: 4, display: 'flex', alignItems: 'center', gap: 6,
            fontFamily: 'var(--font-body)', fontSize: 13,
          }}>
            <CozyIcon kind="pin" size={14} color="#9bb5a2" stroke={1.5} />
            Kedai Aksara, Jl. Pemuda
          </div>
          <div style={{
            marginTop: 16, padding: '9px 16px', display: 'inline-block',
            background: '#e7d9b4', color: '#2d4a3e',
            fontFamily: 'var(--font-meta)', fontSize: 11, fontWeight: 500,
            borderRadius: 999, letterSpacing: '0.04em',
          }}>RSVP · 14 teman ikut</div>
        </div>
      </div>

      <CozyTabBar active="home" />
    </div>
  );
}

function CozyTabBar({ active = 'home' }) {
  const tabs = [
    { id: 'home', icon: 'home', label: 'Beranda' },
    { id: 'search', icon: 'search', label: 'Jelajah' },
    { id: 'write', icon: 'pen', primary: true },
    { id: 'events', icon: 'cal', label: 'Acara' },
    { id: 'me', icon: 'user', label: 'Saya' },
  ];
  return (
    <div style={{
      position: 'absolute', bottom: 14, left: 14, right: 14,
      background: '#fbf6ec',
      borderRadius: 28,
      padding: '10px 8px',
      display: 'flex', justifyContent: 'space-around', alignItems: 'center',
      boxShadow: '0 10px 30px -8px rgba(75,45,20,0.18), 0 0 0 1px rgba(0,0,0,0.04)',
    }}>
      {tabs.map(t => t.primary ? (
        <div key={t.id} style={{
          width: 50, height: 50, borderRadius: 18,
          background: 'var(--brick)', color: 'var(--paper-3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 6px 14px -4px rgba(139,58,42,0.45)',
        }}>
          <CozyIcon kind={t.icon} size={22} color="#f5e9d8" stroke={1.6} />
        </div>
      ) : (
        <div key={t.id} style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
          color: t.id === active ? 'var(--brick)' : 'var(--ink-faint)',
          flex: 1, padding: '4px 0',
        }}>
          <CozyIcon kind={t.icon} size={22} stroke={1.6}
            fill={t.id === active ? 'var(--brick-tint)' : 'none'} />
          <div style={{
            fontFamily: 'var(--font-meta)', fontSize: 9,
            letterSpacing: '0.04em',
          }}>{t.label}</div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────── STORY DETAIL ───────────────────────────
function CozyStory() {
  const { FEATURED, COMMENTS } = window.CONTENT;
  return (
    <div className="vibe-cozy" style={{
      width: '100%', minHeight: '100%',
      paddingTop: 56, paddingBottom: 90,
    }}>
      {/* Top chrome */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '12px 18px 8px',
      }}>
        <div style={{
          width: 38, height: 38, borderRadius: '50%',
          background: 'var(--paper-2)', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          border: '1px solid var(--border-2)',
        }}>
          <CozyIcon kind="back" size={18} color="var(--ink-soft)" stroke={1.6} />
        </div>
        <span className="pill">Cerpen · Memoar</span>
        <div style={{
          width: 38, height: 38, borderRadius: '50%',
          background: 'var(--paper-2)', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          border: '1px solid var(--border-2)',
        }}>
          <CozyIcon kind="dots" size={18} color="var(--ink-soft)" />
        </div>
      </div>

      {/* Hero card */}
      <div style={{ padding: '8px 16px 0' }}>
        <div className="card-soft" style={{
          padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center',
          textAlign: 'center',
        }}>
          <StoryCover title={FEATURED.title} author={FEATURED.author} width={120} height={170}
            palette={{ bg: '#8b3a2a', ink: '#f5e9d8', tag: '#e9b78f' }}
            font="'Newsreader', Georgia, serif" />
          <h1 className="display" style={{
            margin: '18px 0 0', fontSize: 26, lineHeight: 1.1, textWrap: 'balance',
          }}>{FEATURED.title}</h1>
          <div style={{
            marginTop: 12, display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <Avatar name={FEATURED.author} size={24} />
            <span style={{
              fontFamily: 'var(--font-body)', fontSize: 13.5, color: 'var(--ink-soft)',
            }}>{FEATURED.author}</span>
            <span style={{
              fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-faint)',
            }}>· {FEATURED.date}</span>
          </div>
          <div style={{
            marginTop: 14, display: 'flex', gap: 18,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <CozyIcon kind="heart" size={14} color="var(--brick)" stroke={1.6} />
              <span style={{
                fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-soft)',
              }}>{FEATURED.reactions}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <CozyIcon kind="chat" size={14} color="var(--ink-soft)" stroke={1.6} />
              <span style={{
                fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-soft)',
              }}>{FEATURED.comments}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <CozyIcon kind="bookmark" size={14} color="var(--ink-soft)" stroke={1.6} />
              <span style={{
                fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-soft)',
              }}>{FEATURED.readMin} min</span>
            </div>
          </div>
        </div>
      </div>

      {/* Body card */}
      <div style={{ padding: '12px 16px 0' }}>
        <div className="card-soft" style={{ padding: '22px 22px 8px' }}>
          {FEATURED.body.map((b, i) => {
            if (b.kind === 'h2') {
              return (
                <div key={i} style={{
                  textAlign: 'center', padding: '14px 0 8px',
                  fontFamily: 'var(--font-display)', fontSize: 18,
                  color: 'var(--brick)', fontWeight: 600,
                  fontVariationSettings: '"opsz" 14',
                }}>{b.text}</div>
              );
            }
            if (b.kind === 'highlight') {
              return (
                <div key={i} style={{
                  margin: '14px -10px',
                  padding: '14px 14px 12px',
                  background: 'var(--brick-tint)',
                  borderRadius: 14,
                  border: '1px solid rgba(139,58,42,0.15)',
                }}>
                  <p className="body" style={{
                    margin: 0, fontSize: 15.5, lineHeight: 1.5,
                    color: 'var(--ink)', fontStyle: 'italic',
                  }}>"{b.text}"</p>
                  <div style={{
                    marginTop: 10, display: 'flex', alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ display: 'flex' }}>
                        {COMMENTS.slice(0, 3).map((c, j) => (
                          <div key={c.id} style={{ marginLeft: j === 0 ? 0 : -6 }}>
                            <Avatar name={c.name} size={20} ring ringColor="var(--brick-tint)" />
                          </div>
                        ))}
                      </div>
                      <span style={{
                        fontFamily: 'var(--font-meta)', fontSize: 10.5, color: 'var(--brick-deep)',
                      }}>{b.comments} sorotan</span>
                    </div>
                    <span style={{
                      fontFamily: 'var(--font-meta)', fontSize: 10.5, color: 'var(--brick-deep)',
                      letterSpacing: '0.05em',
                    }}>LIHAT →</span>
                  </div>
                </div>
              );
            }
            return (
              <p key={i} className="body" style={{
                margin: '0 0 14px', fontSize: 15.5, lineHeight: 1.6,
              }}>{b.text}</p>
            );
          })}
        </div>
      </div>

      {/* Comments preview */}
      <div style={{ padding: '20px 16px 0' }}>
        <div className="display" style={{
          fontSize: 17, marginBottom: 12, paddingLeft: 6,
        }}>Sorotan pembaca</div>
        {COMMENTS.map((c) => (
          <div key={c.id} className="card-soft" style={{
            padding: 14, marginBottom: 8, display: 'flex', gap: 10,
          }}>
            <Avatar name={c.name} size={32} />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600 }}>{c.name}</span>
                <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-faint)' }}>{c.when}</span>
              </div>
              <p className="body" style={{ margin: '4px 0 0', fontSize: 13.5, lineHeight: 1.45 }}>{c.text}</p>
              <div style={{
                marginTop: 8, display: 'flex', gap: 14,
                fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)',
              }}>
                <span>♡ Suka</span>
                <span>Balas</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <CozyTabBar active="" />
    </div>
  );
}

Object.assign(window, { CozyHome, CozyStory });
