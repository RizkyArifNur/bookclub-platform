// Klasik — Engagement screens: highlight a sentence, write a comment, see the thread.

// ─────────────────────────── A. SELECTION + ACTION POPOVER ───────────────────────────
function KlasikHighlightSelect() {
  return (
    <div className="vibe-klasik" style={{
      width: '100%', minHeight: '100%', background: 'var(--paper)',
      paddingTop: 56, paddingBottom: 0, position: 'relative',
    }}>
      {/* Top chrome */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '10px 18px 8px',
      }}>
        <span className="smallcaps" style={{ fontSize: 10 }}>← Kembali</span>
        <span className="masthead" style={{ fontSize: 14, letterSpacing: '0.04em' }}>Pustaka</span>
        <span className="smallcaps" style={{ fontSize: 10 }}>···</span>
      </div>
      <div className="rule-thin" style={{ margin: '0 18px' }} />

      {/* Title */}
      <div style={{ padding: '18px 22px 0', textAlign: 'center' }}>
        <div className="smallcaps" style={{ color: 'var(--brick)' }}>Cerpen · Memoar</div>
        <h1 className="masthead" style={{
          margin: '6px 0 0', fontSize: 22, lineHeight: 1.05, textWrap: 'balance',
        }}>Surat dari Pantai Bandengan</h1>
        <div className="smallcaps" style={{ marginTop: 6 }}>
          oleh <span style={{ color: 'var(--ink)' }}>Tiyas Aria</span>
        </div>
      </div>

      {/* Section marker */}
      <div style={{ padding: '18px 22px 0', textAlign: 'center' }}>
        <span className="masthead" style={{
          fontSize: 13, color: 'var(--brick)', letterSpacing: '0.25em',
        }}>I</span>
      </div>

      {/* Body */}
      <div style={{ padding: '14px 22px 0', fontFamily: 'var(--font-body)' }}>
        <p style={{
          margin: '0 0 14px', fontSize: 16, lineHeight: 1.55,
          color: 'var(--ink-soft)', textAlign: 'justify',
        }}>
          <span style={{
            fontFamily: 'var(--font-display)', fontSize: 56, lineHeight: 0.85,
            float: 'left', padding: '6px 8px 0 0', color: 'var(--brick)',
          }}>A</span>
          ku menulis ini dari sebuah bangku kayu di Pantai Bandengan, sore yang kelima sejak aku tiba di Jepara. Anginnya tidak seperti yang kuingat. Lebih hangat, mungkin lebih malas. Atau mungkin akulah yang berubah.
        </p>

        {/* The sentence being actively selected */}
        <p style={{
          margin: '0 0 14px', fontSize: 16, lineHeight: 1.6,
          color: 'var(--ink-soft)', textAlign: 'justify', position: 'relative',
        }}>
          Bapak pernah bilang, laut selalu sama.{' '}
          <span style={{
            background: 'rgba(139,58,42,0.22)',
            boxShadow: 'inset 0 -1px 0 var(--brick)',
            color: 'var(--ink)',
            padding: '1px 0',
            position: 'relative',
          }}>
            {/* left handle */}
            <span style={{
              position: 'absolute', left: -6, top: -4, width: 12, height: 26,
              display: 'inline-flex', alignItems: 'flex-start', justifyContent: 'center',
            }}>
              <span style={{
                width: 2, height: '100%', background: 'var(--brick)',
              }}/>
              <span style={{
                position: 'absolute', top: -6, width: 12, height: 12,
                borderRadius: '50%', background: 'var(--brick)',
              }}/>
            </span>
            Yang berbeda hanyalah orang yang memandangnya.
            {/* right handle */}
            <span style={{
              position: 'absolute', right: -6, top: -4, width: 12, height: 26,
              display: 'inline-flex', alignItems: 'flex-end', justifyContent: 'center',
            }}>
              <span style={{
                width: 2, height: '100%', background: 'var(--brick)',
              }}/>
              <span style={{
                position: 'absolute', bottom: -6, width: 12, height: 12,
                borderRadius: '50%', background: 'var(--brick)',
              }}/>
            </span>
          </span>{' '}
          Saat itu aku tidak mengerti — aku sembilan tahun, dan laut hanyalah tempat menendang pasir hingga matahari turun di belakang Pulau Panjang.
        </p>
      </div>

      {/* Floating action popover */}
      <div style={{
        position: 'absolute', top: 360, left: '50%', transform: 'translateX(-50%)',
        background: 'var(--ink)', color: 'var(--paper-3)',
        borderRadius: 4, padding: '4px',
        display: 'flex', alignItems: 'stretch',
        boxShadow: '0 12px 28px rgba(31,22,17,0.35), 0 0 0 0.5px rgba(31,22,17,0.5)',
        zIndex: 10,
      }}>
        {[
          { icon: '❦', label: 'Sorot' },
          { icon: '✎', label: 'Komentar', primary: true },
          { icon: '"', label: 'Kutip' },
          { icon: '✦', label: 'Tandai' },
          { icon: '↗', label: 'Bagikan' },
        ].map((a, i) => (
          <React.Fragment key={i}>
            {i > 0 && <div style={{
              width: 0.5, background: 'rgba(245,233,216,0.2)',
            }}/>}
            <div style={{
              padding: '8px 12px', textAlign: 'center', minWidth: 50,
              background: a.primary ? 'var(--brick)' : 'transparent',
              borderRadius: a.primary ? 2 : 0,
            }}>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 16,
                color: a.primary ? 'var(--paper-3)' : '#e8b04b',
              }}>{a.icon}</div>
              <div style={{
                marginTop: 3, fontFamily: 'var(--font-meta)', fontSize: 8.5,
                letterSpacing: '0.06em', textTransform: 'uppercase',
                color: 'var(--paper-3)', opacity: a.primary ? 1 : 0.85,
              }}>{a.label}</div>
            </div>
          </React.Fragment>
        ))}
        {/* triangle pointer */}
        <div style={{
          position: 'absolute', bottom: -6, left: '50%', transform: 'translateX(-50%) rotate(45deg)',
          width: 10, height: 10, background: 'var(--ink)',
        }}/>
      </div>

      {/* Helper note */}
      <div style={{
        position: 'absolute', bottom: 36, left: 0, right: 0,
        padding: '0 24px', textAlign: 'center',
      }}>
        <div className="smallcaps" style={{
          color: 'var(--ink-mute)', fontSize: 9,
        }}>Tarik gagang untuk memilih kalimat lebih panjang</div>
      </div>
    </div>
  );
}

// ─────────────────────────── B. COMMENT COMPOSER ───────────────────────────
function KlasikCommentCompose() {
  return (
    <div className="vibe-klasik" style={{
      width: '100%', minHeight: '100%', background: 'var(--paper)',
      paddingTop: 56, paddingBottom: 0,
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Top chrome */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '10px 18px 8px',
      }}>
        <span className="smallcaps" style={{ fontSize: 10 }}>✕ Batal</span>
        <span className="masthead" style={{ fontSize: 14, letterSpacing: '0.04em' }}>
          Sorotan Baru
        </span>
        <span className="smallcaps" style={{ fontSize: 10, color: 'var(--brick)' }}>Kirim</span>
      </div>
      <div className="rule-thin" style={{ margin: '0 18px' }} />

      {/* Story reference */}
      <div style={{ padding: '14px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 6, fontSize: 9 }}>
          Pada cerita
        </div>
        <div style={{
          display: 'flex', gap: 10, alignItems: 'center',
          padding: '8px 0',
        }}>
          <StoryCover title="Surat dari Pantai Bandengan" author="Tiyas Aria" width={32} height={44}
            palette={{ bg: '#8b3a2a', ink: '#f5e9d8', tag: '#e9b78f' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--ink)',
              lineHeight: 1.15,
            }}>Surat dari Pantai Bandengan</div>
            <div style={{
              fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-mute)',
              marginTop: 2,
            }}>oleh Tiyas Aria · paragraf 2</div>
          </div>
        </div>
      </div>

      {/* Quoted passage */}
      <div style={{ padding: '14px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 8, fontSize: 9 }}>
          Kalimat yang kamu sorot
        </div>
        <div style={{
          paddingLeft: 14, borderLeft: '3px solid var(--brick)',
        }}>
          <p style={{
            margin: 0, fontFamily: 'var(--font-body)', fontSize: 15.5,
            lineHeight: 1.5, color: 'var(--ink)', fontStyle: 'italic',
          }}>"Yang berbeda hanyalah orang yang memandangnya."</p>
          <div style={{
            marginTop: 6, fontFamily: 'var(--font-meta)', fontSize: 9.5,
            color: 'var(--ink-faint)', display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span>Sudah disorot oleh 3 pembaca lain</span>
            <span style={{
              padding: '1px 6px', border: '0.5px solid var(--ink-faint)',
              color: 'var(--brick)', cursor: 'pointer',
            }}>Lihat</span>
          </div>
        </div>
      </div>

      {/* Reaction strip */}
      <div style={{ padding: '20px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 10, fontSize: 9 }}>
          Reaksi (opsional)
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {[
            { glyph: '❦', label: 'Resonansi', active: true },
            { glyph: '✦', label: 'Tercerahkan' },
            { glyph: '♡', label: 'Cinta' },
            { glyph: '☉', label: 'Pertanyaan' },
            { glyph: '❄', label: 'Pilu' },
          ].map(r => (
            <div key={r.label} style={{
              flex: 1, textAlign: 'center', padding: '8px 4px',
              border: r.active ? '1px solid var(--brick)' : '0.5px solid var(--ink-mute)',
              background: r.active ? 'rgba(139,58,42,0.06)' : 'var(--paper-2)',
            }}>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 18,
                color: r.active ? 'var(--brick)' : 'var(--ink-soft)',
              }}>{r.glyph}</div>
              <div style={{
                marginTop: 3, fontFamily: 'var(--font-meta)', fontSize: 7.5,
                letterSpacing: '0.04em', textTransform: 'uppercase',
                color: r.active ? 'var(--brick)' : 'var(--ink-mute)',
              }}>{r.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Comment input */}
      <div style={{ padding: '20px 22px 0', flex: 1 }}>
        <div className="smallcaps" style={{ marginBottom: 8, fontSize: 9 }}>
          Tulis pikiranmu
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Avatar name="Tiyas Aria" size={32} />
          <div style={{ flex: 1 }}>
            <div style={{
              fontFamily: 'var(--font-body)', fontSize: 14.5, lineHeight: 1.5,
              color: 'var(--ink-soft)', minHeight: 80,
            }}>
              Kalimat ini menampar pelan sekali. Aku baca tiga kali — yang berubah dari kita memang cara kita melihat, bukan apa yang dilihat.
              <span style={{
                display: 'inline-block', width: 1.5, height: 18,
                background: 'var(--brick)', marginLeft: 2, verticalAlign: 'middle',
              }}>|</span>
            </div>
            <div style={{
              marginTop: 8, display: 'flex', justifyContent: 'space-between',
              alignItems: 'center',
              fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-mute)',
            }}>
              <span>142 / 500 karakter</span>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 13 }}>B</span>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontStyle: 'italic' }}>I</span>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 13 }}>"</span>
                <span style={{ color: 'var(--brick)' }}>@</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Privacy + send bar */}
      <div style={{
        padding: '12px 22px',
        borderTop: '0.5px solid var(--border)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <div style={{
            width: 16, height: 16, borderRadius: '50%',
            border: '1px solid var(--ink)',
            background: 'var(--ink)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--paper-3)' }}/>
          </div>
          <span className="smallcaps" style={{ fontSize: 9 }}>Publik</span>
          <span style={{
            fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--ink-mute)',
            fontStyle: 'italic',
          }}>· semua pembaca bisa melihat</span>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────── C. HIGHLIGHT THREAD ───────────────────────────
function KlasikHighlightThread() {
  const thread = [
    {
      who: 'Ranti Saraswati', from: 'Jepara',
      reaction: 'Resonansi',
      text: 'Kalimat ini menampar pelan sekali. Aku baca tiga kali.',
      when: '2 jam', likes: 12,
      replies: [
        { who: 'Tiyas Aria (penulis)', text: 'Terima kasih, Ranti. Aku menulis kalimat itu dengan ragu — senang akhirnya ada yang menangkap.', when: '1 jam', likes: 8, author: true },
        { who: 'Ranti Saraswati', text: 'Tidak ragu sama sekali, justru itu yang membuatnya jujur.', when: '52 mnt', likes: 3 },
      ],
    },
    {
      who: 'Bayu Pramudita', from: 'Tahunan',
      reaction: 'Tercerahkan',
      text: 'Ini paragraf paling jujur yang kubaca minggu ini. Aku jadi ingat tulisan Pramoedya di Bukan Pasar Malam — soal melihat hal yang sama dengan mata yang sudah lain.',
      when: '5 jam', likes: 7,
      replies: [],
    },
    {
      who: 'Mbak Yuli', from: 'Mantingan',
      reaction: 'Cinta',
      text: 'Apakah Pak Mardi yang dulu di pintu utara? Aku kenal anaknya — sekarang jualan kelapa di Bandengan.',
      when: 'kemarin', likes: 4,
      replies: [
        { who: 'Tiyas Aria (penulis)', text: 'Iya betul, Mbak! Aku tidak tahu kalau anaknya masih di sini. Apakah masih dengan gerobak biru itu?', when: 'kemarin', likes: 2, author: true },
      ],
    },
  ];

  const reactionGlyph = { 'Resonansi': '❦', 'Tercerahkan': '✦', 'Cinta': '♡' };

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
        <span className="smallcaps" style={{ fontSize: 10 }}>← Cerita</span>
        <span className="masthead" style={{ fontSize: 14 }}>Sorotan</span>
        <span className="smallcaps" style={{ fontSize: 10 }}>···</span>
      </div>
      <div className="rule-thin" style={{ margin: '0 18px' }} />

      {/* Quoted passage hero */}
      <div style={{ padding: '20px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 10, color: 'var(--brick)' }}>
          Kalimat yang banyak disorot
        </div>
        <div style={{
          position: 'relative', padding: '16px 14px 16px 18px',
          borderLeft: '3px solid var(--brick)',
          background: 'rgba(139,58,42,0.04)',
        }}>
          <span style={{
            position: 'absolute', top: 6, left: 6,
            fontFamily: 'var(--font-display)', fontSize: 36, color: 'var(--brick)',
            opacity: 0.4, lineHeight: 0.6,
          }}>"</span>
          <p style={{
            margin: 0, fontFamily: 'var(--font-display)', fontSize: 18,
            lineHeight: 1.35, color: 'var(--ink)', fontStyle: 'italic',
            textWrap: 'balance',
          }}>Yang berbeda hanyalah orang yang memandangnya.</p>
          <div style={{
            marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <div style={{
              fontFamily: 'var(--font-meta)', fontSize: 9.5,
              color: 'var(--ink-mute)', letterSpacing: '0.04em',
            }}>
              dari "Surat dari Pantai Bandengan" · oleh Tiyas Aria
            </div>
            <div style={{
              fontFamily: 'var(--font-meta)', fontSize: 9.5,
              color: 'var(--brick)',
            }}>18 sorotan</div>
          </div>
        </div>
      </div>

      {/* Reaction summary */}
      <div style={{ padding: '20px 22px 0' }}>
        <div className="rule-thin" />
        <div style={{
          padding: '12px 0', display: 'flex', gap: 16, justifyContent: 'space-around',
        }}>
          {[
            { glyph: '❦', label: 'Resonansi', n: 9 },
            { glyph: '✦', label: 'Tercerahkan', n: 5 },
            { glyph: '♡', label: 'Cinta', n: 3 },
            { glyph: '☉', label: 'Pertanyaan', n: 1 },
          ].map(r => (
            <div key={r.label} style={{ textAlign: 'center' }}>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--brick)',
              }}>{r.glyph}</div>
              <div style={{
                fontFamily: 'var(--font-meta)', fontSize: 12, color: 'var(--ink)',
                marginTop: 2,
              }}>{r.n}</div>
              <div style={{
                fontFamily: 'var(--font-meta)', fontSize: 7.5,
                letterSpacing: '0.04em', textTransform: 'uppercase',
                color: 'var(--ink-mute)', marginTop: 1,
              }}>{r.label}</div>
            </div>
          ))}
        </div>
        <div className="rule-thin" />
      </div>

      {/* Filter row */}
      <div style={{
        padding: '14px 22px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span className="smallcaps" style={{ fontSize: 10 }}>{thread.length} komentar · 4 balasan</span>
        <span className="smallcaps" style={{ fontSize: 9, color: 'var(--brick)' }}>Terbaru ↓</span>
      </div>

      {/* Comments */}
      <div style={{ padding: '8px 22px 0' }}>
        {thread.map((c, i) => (
          <div key={i} style={{
            padding: '14px 0', borderTop: '0.5px solid var(--border)',
          }}>
            {/* main comment */}
            <div style={{ display: 'flex', gap: 12 }}>
              <Avatar name={c.who} size={36} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
                  gap: 8,
                }}>
                  <div>
                    <span style={{
                      fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--ink)',
                    }}>{c.who}</span>
                    <span style={{
                      fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-faint)',
                      marginLeft: 6,
                    }}>· {c.from}</span>
                  </div>
                  <span style={{
                    fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-faint)',
                  }}>{c.when}</span>
                </div>
                <div style={{
                  marginTop: 4, display: 'flex', alignItems: 'center', gap: 4,
                }}>
                  <span style={{ color: 'var(--brick)', fontSize: 12 }}>{reactionGlyph[c.reaction]}</span>
                  <span style={{
                    fontFamily: 'var(--font-meta)', fontSize: 8.5, color: 'var(--brick)',
                    letterSpacing: '0.06em', textTransform: 'uppercase',
                  }}>{c.reaction}</span>
                </div>
                <p style={{
                  margin: '6px 0 8px', fontFamily: 'var(--font-body)', fontSize: 14,
                  lineHeight: 1.5, color: 'var(--ink-soft)',
                }}>{c.text}</p>
                <div style={{
                  display: 'flex', gap: 18,
                  fontFamily: 'var(--font-meta)', fontSize: 10,
                  color: 'var(--ink-mute)', letterSpacing: '0.04em',
                }}>
                  <span>❦ {c.likes}</span>
                  <span>↩ Balas</span>
                  <span style={{ flex: 1 }} />
                  <span>···</span>
                </div>
              </div>
            </div>

            {/* replies */}
            {c.replies.length > 0 && (
              <div style={{
                marginTop: 12, marginLeft: 36, paddingLeft: 12,
                borderLeft: '0.5px solid var(--border)',
              }}>
                {c.replies.map((r, j) => (
                  <div key={j} style={{
                    padding: '10px 0', display: 'flex', gap: 10,
                    borderTop: j === 0 ? 'none' : '0.5px solid var(--border)',
                  }}>
                    <Avatar name={r.who} size={26} />
                    <div style={{ flex: 1 }}>
                      <div style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
                      }}>
                        <div>
                          <span style={{
                            fontFamily: 'var(--font-display)', fontSize: 12.5, color: 'var(--ink)',
                          }}>{r.who}</span>
                          {r.author && (
                            <span style={{
                              marginLeft: 6, padding: '0 5px',
                              fontFamily: 'var(--font-meta)', fontSize: 7.5,
                              letterSpacing: '0.06em', textTransform: 'uppercase',
                              background: 'var(--brick)', color: 'var(--paper-3)',
                            }}>Penulis</span>
                          )}
                        </div>
                        <span style={{
                          fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-faint)',
                        }}>{r.when}</span>
                      </div>
                      <p style={{
                        margin: '4px 0 6px', fontFamily: 'var(--font-body)', fontSize: 13,
                        lineHeight: 1.45, color: 'var(--ink-soft)',
                      }}>{r.text}</p>
                      <div style={{
                        display: 'flex', gap: 14,
                        fontFamily: 'var(--font-meta)', fontSize: 9.5,
                        color: 'var(--ink-mute)',
                      }}>
                        <span>❦ {r.likes}</span>
                        <span>↩ Balas</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Sticky reply bar (above tab bar) */}
      <div style={{
        position: 'absolute', bottom: 62, left: 0, right: 0,
        background: 'var(--paper)',
        borderTop: '0.5px solid var(--ink)',
        padding: '10px 18px',
        display: 'flex', gap: 10, alignItems: 'center',
      }}>
        <Avatar name="Tiyas Aria" size={28} />
        <div style={{
          flex: 1, padding: '8px 12px',
          border: '0.5px solid var(--ink-mute)',
          fontFamily: 'var(--font-body)', fontSize: 13,
          color: 'var(--ink-faint)', fontStyle: 'italic',
          background: 'var(--paper-2)',
        }}>Tambah pikiran kamu...</div>
        <span style={{
          fontFamily: 'var(--font-meta)', fontSize: 10,
          color: 'var(--brick)', letterSpacing: '0.06em',
        }}>KIRIM</span>
      </div>

      <KlasikTabBar active="" />
    </div>
  );
}

Object.assign(window, { KlasikHighlightSelect, KlasikCommentCompose, KlasikHighlightThread });
