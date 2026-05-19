// Vibe 2 — Editorial: magazine-style, airy, big Cormorant display.

function EdIcon({ kind, size = 20, color = 'currentColor' }) {
  const s = size, c = color;
  const map = {
    home: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.2"><path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-7h-6v7H4a1 1 0 01-1-1v-9z"/></svg>,
    book: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.2"><path d="M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4V4zM20 4h-7a3 3 0 00-3 3v13a2 2 0 012-2h8V4z"/></svg>,
    cal: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.2"><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 9h18M8 3v4M16 3v4"/></svg>,
    pen: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.4"><path d="M14 4l6 6-11 11H3v-6L14 4z"/></svg>,
    user: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.2"><circle cx="12" cy="9" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></svg>,
    search: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.2"><circle cx="11" cy="11" r="6"/><path d="M20 20l-5-5"/></svg>,
    bell: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.2"><path d="M6 8a6 6 0 0112 0v5l2 3H4l2-3V8zM10 19a2 2 0 004 0"/></svg>,
    back: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.2"><path d="M14 6l-6 6 6 6"/></svg>,
    dots: <svg width={s} height={s} viewBox="0 0 24 24" fill={c}><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>,
    heart: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.4"><path d="M12 21s-7-4.5-9-9.5C2 8 4 5 7 5c2 0 4 1.5 5 3 1-1.5 3-3 5-3 3 0 5 3 4 6.5-2 5-9 9.5-9 9.5z"/></svg>,
    chat: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.2"><path d="M4 5h16v11H8l-4 4V5z"/></svg>,
    share: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.2"><path d="M4 12v6a2 2 0 002 2h12a2 2 0 002-2v-6M16 6l-4-4-4 4M12 2v14"/></svg>,
  };
  return map[kind] || null;
}

// ─────────────────────────── HOME ───────────────────────────
function EditorialHome() {
  const { FEATURED, STORIES } = window.CONTENT;
  return (
    <div className="vibe-editorial" style={{
      width: '100%', minHeight: '100%',
      paddingTop: 56, paddingBottom: 80,
    }}>
      {/* Top bar */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '14px 24px 6px',
      }}>
        <div style={{
          fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 500,
          letterSpacing: '-0.005em',
        }}>Pustaka<span style={{ color: 'var(--brick)' }}>.</span></div>
        <div style={{ display: 'flex', gap: 16 }}>
          <EdIcon kind="search" size={20} color="var(--ink)"/>
          <EdIcon kind="bell" size={20} color="var(--ink)"/>
        </div>
      </div>

      {/* meta line */}
      <div style={{
        padding: '0 24px', display: 'flex', justifyContent: 'space-between',
        marginTop: 4,
      }}>
        <span className="meta">No. 124 · Jepara</span>
        <span className="meta">Kamis, 14 Mei</span>
      </div>

      {/* Featured hero — huge type */}
      <div style={{ padding: '32px 24px 0' }}>
        <div className="meta" style={{ color: 'var(--brick)' }}>— Cerita Pilihan</div>
        <h1 className="display" style={{
          margin: '14px 0 0', fontSize: 52, fontWeight: 400,
          textWrap: 'balance',
        }}>{FEATURED.title}</h1>
        <p className="body" style={{
          margin: '20px 0 0', fontSize: 15.5, lineHeight: 1.55,
          fontStyle: 'italic',
        }}>{FEATURED.excerpt}</p>

        <div style={{
          marginTop: 22, display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <Avatar name={FEATURED.author} size={36} />
          <div style={{ flex: 1 }}>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: 15, color: 'var(--ink)',
            }}>{FEATURED.author}</div>
            <div className="meta">{FEATURED.authorBio} · {FEATURED.readMin} min</div>
          </div>
          <div style={{
            padding: '8px 14px', background: 'var(--ink)', color: 'var(--paper-3)',
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.1em',
            textTransform: 'uppercase', borderRadius: 999,
          }}>Baca</div>
        </div>
      </div>

      {/* full-bleed hairline */}
      <div style={{
        margin: '36px 0 28px', borderTop: '0.5px solid var(--border)',
      }} />

      {/* Stories list — magazine columns */}
      <div style={{ padding: '0 24px' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          marginBottom: 18,
        }}>
          <div className="display" style={{ fontSize: 28, fontWeight: 400 }}>
            Yang Baru
          </div>
          <span className="meta">{STORIES.length} cerita</span>
        </div>

        {STORIES.slice(0, 3).map((s, i) => (
          <div key={s.id} style={{
            display: 'flex', gap: 16, padding: '18px 0',
            borderTop: i === 0 ? 'none' : '0.5px solid var(--border-2)',
          }}>
            <div style={{ flex: 1 }}>
              <div className="meta" style={{ marginBottom: 6 }}>{s.tags.join(' · ')}</div>
              <div className="display" style={{
                fontSize: 22, lineHeight: 1.05, fontWeight: 400,
                textWrap: 'balance',
              }}>{s.title}</div>
              <p className="body" style={{
                margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.45,
              }}>{s.excerpt}</p>
              <div style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center' }}>
                <Avatar name={s.author} size={20} />
                <span style={{
                  fontFamily: 'var(--font-body)', fontSize: 12.5, fontStyle: 'italic',
                  color: 'var(--ink-soft)',
                }}>{s.author}</span>
                <span className="meta">·</span>
                <span className="meta">{s.readMin} min</span>
              </div>
            </div>
            <StoryCover title={s.title} author={s.author} width={72} height={96}
              font="'Cormorant Garamond', Georgia, serif" />
          </div>
        ))}
      </div>

      {/* "Acara minggu ini" feature card */}
      <div style={{
        margin: '28px 24px 0', padding: '22px 22px 24px',
        background: '#1f1611', color: 'var(--paper-3)', borderRadius: 4,
      }}>
        <div className="meta" style={{ color: 'var(--brick-soft)' }}>— Acara Klub</div>
        <div className="display" style={{
          fontSize: 26, fontWeight: 400, marginTop: 8, color: 'var(--paper-3)',
          textWrap: 'balance',
        }}>Diskusi: "Bumi Manusia" Pramoedya</div>
        <div className="meta" style={{
          marginTop: 14, color: 'var(--paper-3)', opacity: 0.7,
        }}>Sabtu, 31 Mei · 15.30</div>
        <div className="meta" style={{
          marginTop: 4, color: 'var(--paper-3)', opacity: 0.7,
        }}>Kedai Aksara, Jl. Pemuda</div>
        <div style={{
          marginTop: 18, padding: '10px 16px', display: 'inline-block',
          background: 'var(--paper-3)', color: 'var(--ink)',
          fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.08em',
          textTransform: 'uppercase', borderRadius: 999,
        }}>Daftar RSVP →</div>
      </div>

      <EditorialTabBar active="home" />
    </div>
  );
}

function EditorialTabBar({ active = 'home' }) {
  const tabs = [
    { id: 'home', icon: 'home', label: 'Beranda' },
    { id: 'search', icon: 'search', label: 'Jelajah' },
    { id: 'write', icon: 'pen', label: 'Tulis', primary: true },
    { id: 'events', icon: 'cal', label: 'Acara' },
    { id: 'me', icon: 'user', label: 'Saya' },
  ];
  return (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0,
      background: 'var(--paper-3)',
      borderTop: '0.5px solid var(--border)',
      padding: '12px 12px 26px',
      display: 'flex', justifyContent: 'space-around', alignItems: 'center',
      fontFamily: 'var(--font-meta)',
    }}>
      {tabs.map(t => t.primary ? (
        <div key={t.id} style={{
          width: 44, height: 44, borderRadius: '50%',
          background: 'var(--brick)', color: 'var(--paper-3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <EdIcon kind={t.icon} size={18} color="var(--paper-3)" />
        </div>
      ) : (
        <div key={t.id} style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
          color: t.id === active ? 'var(--ink)' : 'var(--ink-faint)',
          flex: 1,
        }}>
          <EdIcon kind={t.icon} size={20} />
          <div style={{ fontSize: 9, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{t.label}</div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────── STORY DETAIL ───────────────────────────
function EditorialStory() {
  const { FEATURED, COMMENTS } = window.CONTENT;
  return (
    <div className="vibe-editorial" style={{
      width: '100%', minHeight: '100%',
      paddingTop: 56, paddingBottom: 88,
    }}>
      {/* Top chrome */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '12px 22px 8px',
      }}>
        <EdIcon kind="back" size={22} color="var(--ink)" />
        <span className="meta">Cerpen</span>
        <EdIcon kind="dots" size={22} color="var(--ink)" />
      </div>

      {/* Hero block */}
      <div style={{ padding: '40px 24px 0' }}>
        <div className="meta" style={{ color: 'var(--brick)' }}>— {FEATURED.tags[0]}</div>
        <h1 className="display" style={{
          margin: '16px 0 0', fontSize: 56, lineHeight: 0.95, fontWeight: 400,
          textWrap: 'balance', letterSpacing: '-0.015em',
        }}>{FEATURED.title}</h1>

        <div style={{
          marginTop: 28, display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <Avatar name={FEATURED.author} size={40} />
          <div style={{ flex: 1 }}>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: 16,
            }}>{FEATURED.author}</div>
            <div className="meta">{FEATURED.date} · {FEATURED.readMin} min baca</div>
          </div>
          <div style={{
            padding: '8px 14px', borderRadius: 999,
            border: '1px solid var(--ink)',
            fontFamily: 'var(--font-meta)', fontSize: 10,
            letterSpacing: '0.08em', textTransform: 'uppercase',
          }}>Ikuti</div>
        </div>
      </div>

      {/* hairline */}
      <div style={{
        margin: '36px 24px 28px', borderTop: '0.5px solid var(--border)',
      }} />

      {/* Body */}
      <div style={{ padding: '0 24px' }}>
        {FEATURED.body.map((b, i) => {
          if (b.kind === 'h2') {
            return (
              <div key={i} style={{
                textAlign: 'center', padding: '24px 0 12px',
                fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--brick)',
                fontStyle: 'italic',
              }}>{b.text}</div>
            );
          }
          if (b.kind === 'highlight') {
            return (
              <div key={i} style={{
                position: 'relative', margin: '20px 0',
                padding: '16px 18px 16px 22px',
                borderLeft: '2px solid var(--brick)',
                background: 'rgba(139,58,42,0.04)',
              }}>
                <p className="body" style={{
                  margin: 0, fontSize: 19, lineHeight: 1.4,
                  fontFamily: 'var(--font-display)', fontWeight: 400,
                  fontStyle: 'italic', color: 'var(--ink)',
                }}>"{b.text}"</p>
                <div style={{
                  marginTop: 10, display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  <div style={{ display: 'flex' }}>
                    {COMMENTS.slice(0, 3).map((c, j) => (
                      <div key={c.id} style={{ marginLeft: j === 0 ? 0 : -6 }}>
                        <Avatar name={c.name} size={20} ring ringColor="var(--paper-3)" />
                      </div>
                    ))}
                  </div>
                  <span className="meta" style={{ color: 'var(--brick)' }}>
                    {b.comments} sorotan pembaca →
                  </span>
                </div>
              </div>
            );
          }
          return (
            <p key={i} className="body" style={{
              margin: i === 0 ? '0 0 18px' : '0 0 18px',
              fontSize: 16.5, lineHeight: 1.65, color: 'var(--ink-soft)',
            }}>{b.text}</p>
          );
        })}
      </div>

      {/* Inline reaction prompt */}
      <div style={{
        margin: '28px 24px 0', padding: '20px 0',
        borderTop: '0.5px solid var(--border)',
        borderBottom: '0.5px solid var(--border)',
        textAlign: 'center',
      }}>
        <div className="meta" style={{ marginBottom: 10 }}>Pilih kalimat untuk menyorot</div>
        <div className="display" style={{
          fontSize: 16, fontStyle: 'italic', color: 'var(--ink-mute)',
        }}>Tekan dan tahan teks di atas ↑</div>
      </div>

      {/* Comments preview */}
      <div style={{ padding: '24px 24px 0' }}>
        <div className="meta" style={{ marginBottom: 14 }}>Sorotan pembaca · {COMMENTS.length}</div>
        {COMMENTS.map((c) => (
          <div key={c.id} style={{ padding: '12px 0', display: 'flex', gap: 12 }}>
            <Avatar name={c.name} size={32} />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 14 }}>{c.name}</span>
                <span className="meta" style={{ fontSize: 9 }}>{c.when}</span>
              </div>
              <p className="body" style={{ margin: '4px 0 0', fontSize: 13.5, lineHeight: 1.45 }}>{c.text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Floating bottom action bar */}
      <div style={{
        position: 'absolute', bottom: 24, left: 16, right: 16,
        background: 'var(--ink)', color: 'var(--paper-3)',
        borderRadius: 999, padding: '12px 18px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 12px 32px rgba(31,22,17,0.32)',
      }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <EdIcon kind="heart" size={18} color="var(--brick-soft)" />
            <span className="meta" style={{ color: 'var(--paper-3)', fontSize: 11 }}>{FEATURED.reactions}</span>
          </div>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <EdIcon kind="chat" size={18} color="var(--paper-3)" />
            <span className="meta" style={{ color: 'var(--paper-3)', fontSize: 11 }}>{FEATURED.comments}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <EdIcon kind="share" size={18} color="var(--paper-3)" />
          <EdIcon kind="book" size={18} color="var(--paper-3)" />
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { EditorialHome, EditorialStory, EditorialTabBar });
