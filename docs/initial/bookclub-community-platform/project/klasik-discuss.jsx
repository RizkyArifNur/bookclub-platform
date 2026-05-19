// Klasik — Story-level comments (whole writing) vs passage-level (per-sentence).
// Complements klasik-engage.jsx which handles the passage-level flow.

// ─────────────────────────── A. STORY-LEVEL COMMENT COMPOSER ───────────────────────────
function KlasikStoryCommentCompose() {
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
          Komentar Cerita
        </span>
        <span className="smallcaps" style={{ fontSize: 10, color: 'var(--brick)' }}>Kirim</span>
      </div>
      <div className="rule-thin" style={{ margin: '0 18px' }} />

      {/* Mode indicator — IMPORTANT: this is the visual difference */}
      <div style={{
        margin: '12px 18px 0', padding: '8px 12px',
        background: 'var(--paper-2)',
        border: '0.5px solid var(--ink-mute)',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{
          width: 22, height: 22, borderRadius: '50%',
          background: 'var(--brick)', color: 'var(--paper-3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'var(--font-display)', fontSize: 13,
          flexShrink: 0,
        }}>❦</div>
        <div style={{ flex: 1 }}>
          <div style={{
            fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--ink)',
          }}>Komentar untuk seluruh cerita</div>
          <div style={{
            fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--ink-mute)',
            fontStyle: 'italic',
          }}>Bukan untuk satu kalimat. Untuk itu, sorot teks dulu.</div>
        </div>
      </div>

      {/* Story reference */}
      <div style={{ padding: '18px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 8, fontSize: 9 }}>
          Cerita yang dikomentari
        </div>
        <div style={{
          display: 'flex', gap: 12, padding: '10px 0',
          borderTop: '0.5px solid var(--border)',
          borderBottom: '0.5px solid var(--border)',
        }}>
          <StoryCover title="Surat dari Pantai Bandengan" author="Tiyas Aria" width={48} height={66}
            palette={{ bg: '#8b3a2a', ink: '#f5e9d8', tag: '#e9b78f' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: 15, color: 'var(--ink)',
              lineHeight: 1.2,
            }}>Surat dari Pantai Bandengan</div>
            <div className="smallcaps" style={{ marginTop: 4, fontSize: 9 }}>oleh Tiyas Aria</div>
            <div style={{
              marginTop: 4, fontFamily: 'var(--font-meta)', fontSize: 9.5,
              color: 'var(--ink-mute)',
            }}>14 Mei 2026 · 6 mnt baca · 124 reaksi</div>
          </div>
        </div>
      </div>

      {/* Reaction strip */}
      <div style={{ padding: '18px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 10, fontSize: 9 }}>
          Bagaimana cerita ini terasa? (opsional)
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {[
            { glyph: '❦', label: 'Indah' },
            { glyph: '✦', label: 'Membuka', active: true },
            { glyph: '♡', label: 'Hangat' },
            { glyph: '☉', label: 'Membuat Berpikir' },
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
                marginTop: 3, fontFamily: 'var(--font-meta)', fontSize: 7,
                letterSpacing: '0.04em', textTransform: 'uppercase',
                color: r.active ? 'var(--brick)' : 'var(--ink-mute)',
                lineHeight: 1.2,
              }}>{r.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Comment input */}
      <div style={{ padding: '20px 22px 0', flex: 1 }}>
        <div className="smallcaps" style={{ marginBottom: 8, fontSize: 9 }}>
          Tulis komentar lengkap
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Avatar name="Tiyas Aria" size={32} />
          <div style={{ flex: 1 }}>
            <div style={{
              fontFamily: 'var(--font-body)', fontSize: 14.5, lineHeight: 1.55,
              color: 'var(--ink-soft)', minHeight: 110,
            }}>
              Aku tumbuh besar di Mlonggo, tidak jauh dari Bandengan. Cerita ini membuatku ingin mengunjungi pantai itu lagi besok pagi — bukan untuk berenang, tapi untuk duduk dan mengukur seberapa jauh aku sudah pergi dari diri yang dulu. Bagian tentang Pak Mardi terasa familiar; setiap penjaga gerbang di Jepara seperti dibentuk dari kayu yang sama.
              <span style={{
                display: 'inline-block', width: 1.5, height: 18,
                background: 'var(--brick)', marginLeft: 2, verticalAlign: 'middle',
              }}>|</span>
            </div>
            <div style={{
              marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-mute)',
            }}>
              <span>318 / 1000 karakter</span>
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
            border: '1px solid var(--ink)', background: 'var(--ink)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--paper-3)' }}/>
          </div>
          <span className="smallcaps" style={{ fontSize: 9 }}>Publik</span>
          <span style={{
            fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--ink-mute)',
            fontStyle: 'italic',
          }}>· akan muncul di bawah cerita</span>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────── B. STORY-LEVEL DISCUSSION ───────────────────────────
function KlasikStoryDiscussion() {
  const comments = [
    {
      who: 'Bayu Pramudita', from: 'Tahunan',
      reaction: 'Membuka', glyph: '✦',
      text: 'Aku tumbuh besar di Mlonggo, tidak jauh dari Bandengan. Cerita ini membuatku ingin mengunjungi pantai itu lagi besok pagi — bukan untuk berenang, tapi untuk duduk dan mengukur seberapa jauh aku sudah pergi dari diri yang dulu.',
      when: '1 jam', likes: 14,
      replies: [
        { who: 'Tiyas Aria (penulis)', text: 'Terima kasih, Bayu. Kalau jadi ke sana, kabari aku — mungkin kita bisa minum kopi di warung Mbak Lis sebelah pintu utara.', when: '38 mnt', likes: 6, author: true },
      ],
    },
    {
      who: 'Ratna Galuh', from: 'Bangsri',
      reaction: 'Pilu', glyph: '❄',
      text: 'Aku menulis komentar ini tiga kali, dan terus dihapus. Ada perasaan yang sulit dijelaskan dari membaca tulisan yang menyentuh tempat-tempat masa kecil sendiri. Tiyas, kamu menggambar Jepara seperti aku mengingat Jepara.',
      when: '3 jam', likes: 23,
      replies: [],
    },
    {
      who: 'Wira Anggara', from: 'Mlonggo',
      reaction: 'Indah', glyph: '❦',
      text: 'Struktur dua babnya brilian. Bab I diam, bab II baru "berbicara". Tidak sabar menunggu bab III — kalau memang ada.',
      when: '5 jam', likes: 9,
      replies: [
        { who: 'Tiyas Aria (penulis)', text: 'Bab III sedang ditulis. Insya Allah dua minggu lagi.', when: '4 jam', likes: 4, author: true },
        { who: 'Wira Anggara', text: 'Sabar menunggu.', when: '4 jam', likes: 1 },
      ],
    },
    {
      who: 'Galuh Wijaya', from: 'Jepara',
      reaction: 'Membuat Berpikir', glyph: '☉',
      text: 'Pertanyaan untuk penulis: kenapa memilih bentuk surat? Apakah ada surat yang sebenarnya pernah ditulis tapi tidak pernah dikirim?',
      when: 'kemarin', likes: 7,
      replies: [],
    },
  ];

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
        <span className="smallcaps" style={{ fontSize: 10 }}>← Cerita</span>
        <span className="masthead" style={{ fontSize: 14 }}>Diskusi</span>
        <span className="smallcaps" style={{ fontSize: 10 }}>···</span>
      </div>
      <div className="rule-thin" style={{ margin: '0 18px' }} />

      {/* Story header */}
      <div style={{ padding: '14px 22px 0' }}>
        <div style={{
          display: 'flex', gap: 12, alignItems: 'center',
        }}>
          <StoryCover title="Surat dari Pantai Bandengan" author="Tiyas Aria" width={44} height={60}
            palette={{ bg: '#8b3a2a', ink: '#f5e9d8', tag: '#e9b78f' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: 15, color: 'var(--ink)',
              lineHeight: 1.15,
            }}>Surat dari Pantai Bandengan</div>
            <div className="smallcaps" style={{ marginTop: 4, fontSize: 9 }}>oleh Tiyas Aria</div>
          </div>
        </div>
      </div>

      {/* Tabs — KEY: shows both levels exist */}
      <div style={{
        margin: '18px 22px 0', display: 'flex',
        borderBottom: '0.5px solid var(--ink)',
      }}>
        {[
          { t: 'Diskusi Cerita', sub: 'untuk cerita utuh', n: 24, active: true },
          { t: 'Sorotan Kalimat', sub: 'per kalimat', n: 18, active: false },
        ].map(tab => (
          <div key={tab.t} style={{
            flex: 1, padding: '8px 0 10px', textAlign: 'center',
            borderBottom: tab.active ? '2px solid var(--brick)' : 'none',
            marginBottom: -1,
          }}>
            <div className="masthead" style={{
              fontSize: 14,
              color: tab.active ? 'var(--brick)' : 'var(--ink-mute)',
            }}>{tab.t} <span style={{
              fontFamily: 'var(--font-meta)', fontSize: 10, marginLeft: 2,
              color: tab.active ? 'var(--brick)' : 'var(--ink-faint)',
            }}>{tab.n}</span></div>
            <div style={{
              marginTop: 2, fontFamily: 'var(--font-body)', fontSize: 10.5,
              color: tab.active ? 'var(--ink-soft)' : 'var(--ink-faint)',
              fontStyle: 'italic',
            }}>{tab.sub}</div>
          </div>
        ))}
      </div>

      {/* Reaction summary for whole story */}
      <div style={{ padding: '14px 22px 0' }}>
        <div className="smallcaps" style={{ marginBottom: 8 }}>Bagaimana pembaca merasa</div>
        <div className="rule-thin" />
        <div style={{
          padding: '10px 0', display: 'flex', gap: 12, justifyContent: 'space-around',
        }}>
          {[
            { glyph: '✦', label: 'Membuka', n: 38 },
            { glyph: '❦', label: 'Indah', n: 31 },
            { glyph: '♡', label: 'Hangat', n: 24 },
            { glyph: '❄', label: 'Pilu', n: 18 },
            { glyph: '☉', label: 'Berpikir', n: 13 },
          ].map(r => (
            <div key={r.label} style={{ textAlign: 'center' }}>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--brick)',
              }}>{r.glyph}</div>
              <div style={{
                fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink)',
                marginTop: 1,
              }}>{r.n}</div>
              <div style={{
                fontFamily: 'var(--font-meta)', fontSize: 7,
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
        padding: '14px 22px 4px', display: 'flex',
        justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span className="smallcaps" style={{ fontSize: 10 }}>{comments.length} komentar · 3 balasan</span>
        <span className="smallcaps" style={{ fontSize: 9, color: 'var(--brick)' }}>Paling disukai ↓</span>
      </div>

      {/* Comments */}
      <div style={{ padding: '0 22px 0' }}>
        {comments.map((c, i) => (
          <div key={i} style={{
            padding: '14px 0',
            borderTop: '0.5px solid var(--border)',
          }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <Avatar name={c.who} size={36} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8,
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
                  <span style={{ color: 'var(--brick)', fontSize: 12 }}>{c.glyph}</span>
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
                  <span>↩ Balas{c.replies.length > 0 && ` (${c.replies.length})`}</span>
                  <span style={{ flex: 1 }} />
                  <span>···</span>
                </div>
              </div>
            </div>

            {/* replies */}
            {c.replies.length > 0 && (
              <div style={{
                marginTop: 10, marginLeft: 36, paddingLeft: 12,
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
        }}>Tulis komentar untuk cerita ini...</div>
        <span style={{
          fontFamily: 'var(--font-meta)', fontSize: 10,
          color: 'var(--brick)', letterSpacing: '0.06em',
        }}>KIRIM</span>
      </div>

      <KlasikTabBar active="" />
    </div>
  );
}

// ─────────────────────────── COMPARISON DIAGRAM ───────────────────────────
function CommentLevelsCompare() {
  return (
    <div style={{
      width: '100%', height: '100%', background: '#f5f1ea',
      padding: 36, boxSizing: 'border-box',
      fontFamily: "'EB Garamond', Georgia, serif", color: '#1f1611',
      display: 'flex', flexDirection: 'column', gap: 18, overflow: 'hidden',
    }}>
      <div>
        <div style={{
          fontFamily: 'JetBrains Mono, monospace', fontSize: 10,
          letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8b3a2a',
        }}>Dua tingkat komentar</div>
        <h1 style={{
          margin: '6px 0 0', fontFamily: "'DM Serif Display', Georgia, serif",
          fontSize: 36, lineHeight: 1.05, fontWeight: 400,
        }}>Per kalimat vs. cerita utuh</h1>
        <p style={{
          margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.5, color: '#3a2e25',
          fontStyle: 'italic', maxWidth: 580,
        }}>Pembaca dapat memberi tanggapan dengan dua cara berbeda. Keduanya hidup berdampingan di setiap cerita, di tab terpisah.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, flex: 1 }}>
        {/* Passage level */}
        <div style={{
          padding: 20, background: '#faf7ef', border: '0.5px solid #1f1611',
          display: 'flex', flexDirection: 'column', gap: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: '#8b3a2a', color: '#f5e9d8',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'DM Serif Display', serif", fontSize: 18,
            }}>"</div>
            <div>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace', fontSize: 9,
                letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8b3a2a',
              }}>Tingkat 1</div>
              <div style={{
                fontFamily: "'DM Serif Display', serif", fontSize: 20, lineHeight: 1,
              }}>Sorotan Kalimat</div>
            </div>
          </div>

          {/* mini illustration */}
          <div style={{
            padding: '12px 14px', background: '#f5f1ea',
            border: '0.5px solid #d9cfbf',
            fontSize: 12.5, lineHeight: 1.5, color: '#3a2e25',
            fontStyle: 'italic',
          }}>
            Bapak pernah bilang, laut selalu sama.{' '}
            <span style={{
              background: 'rgba(139,58,42,0.22)',
              boxShadow: 'inset 0 -1px 0 #8b3a2a',
              color: '#1f1611', fontStyle: 'normal',
            }}>Yang berbeda hanyalah orang yang memandangnya.</span>{' '}
            Saat itu aku tidak mengerti...
            <div style={{
              marginTop: 6, fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5,
              color: '#8b3a2a', fontStyle: 'normal',
            }}>↑ 3 sorotan pada kalimat ini</div>
          </div>

          <div style={{ fontSize: 13, lineHeight: 1.5, color: '#3a2e25' }}>
            <strong>Cocok untuk:</strong> reaksi pada satu kalimat indah, pertanyaan tentang bagian tertentu, atau tafsir pribadi atas satu frasa.
          </div>
          <div style={{
            marginTop: 'auto', fontFamily: 'JetBrains Mono, monospace', fontSize: 10,
            color: '#6b5d52', letterSpacing: '0.06em',
          }}>
            <div>FLOW: Sorot teks → Komentar → Lihat thread</div>
            <div style={{ marginTop: 4 }}>SCREENS: 05b · 05c · 05d</div>
          </div>
        </div>

        {/* Story level */}
        <div style={{
          padding: 20, background: '#faf7ef', border: '0.5px solid #1f1611',
          display: 'flex', flexDirection: 'column', gap: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: '#1f1611', color: '#f5e9d8',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'DM Serif Display', serif", fontSize: 16,
            }}>❦</div>
            <div>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace', fontSize: 9,
                letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8b3a2a',
              }}>Tingkat 2</div>
              <div style={{
                fontFamily: "'DM Serif Display', serif", fontSize: 20, lineHeight: 1,
              }}>Diskusi Cerita</div>
            </div>
          </div>

          {/* mini illustration */}
          <div style={{
            padding: '12px 14px', background: '#f5f1ea',
            border: '0.5px solid #d9cfbf',
            display: 'flex', gap: 8,
          }}>
            <div style={{
              width: 28, height: 38, background: '#8b3a2a', flexShrink: 0,
            }}/>
            <div style={{ flex: 1 }}>
              <div style={{
                fontFamily: "'DM Serif Display', serif", fontSize: 11, lineHeight: 1.1,
              }}>Surat dari Pantai Bandengan</div>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace', fontSize: 8,
                color: '#6b5d52', marginTop: 2, letterSpacing: '0.04em',
              }}>oleh Tiyas Aria</div>
              <div style={{
                marginTop: 6, fontSize: 11, color: '#3a2e25', fontStyle: 'italic',
                lineHeight: 1.4,
              }}>"Struktur dua babnya brilian..."</div>
              <div style={{
                marginTop: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5,
                color: '#8b3a2a', letterSpacing: '0.04em',
              }}>↑ 24 komentar pada cerita utuh</div>
            </div>
          </div>

          <div style={{ fontSize: 13, lineHeight: 1.5, color: '#3a2e25' }}>
            <strong>Cocok untuk:</strong> review menyeluruh, refleksi pribadi yang dipicu cerita, pertanyaan untuk penulis, atau diskusi tentang struktur.
          </div>
          <div style={{
            marginTop: 'auto', fontFamily: 'JetBrains Mono, monospace', fontSize: 10,
            color: '#6b5d52', letterSpacing: '0.06em',
          }}>
            <div>FLOW: Tombol "Komentar" → Tulis → Lihat thread</div>
            <div style={{ marginTop: 4 }}>SCREENS: 05e · 05f</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────── C. STORY HIGHLIGHTS LIST ───────────────────────────
// The "Sorotan Kalimat" tab view — a digest of every sentence that
// readers have highlighted. Tapping any row opens the per-sentence thread (05d).
function KlasikStoryHighlights() {
  const highlights = [
    {
      no: '01', chapter: 'Bab I · paragraf 3',
      text: 'Yang berbeda hanyalah orang yang memandangnya.',
      sorotan: 18, comments: 7,
      topReaction: { glyph: '❦', label: 'Resonansi', n: 9 },
      preview: 'Ranti Saraswati: "Kalimat ini menampar pelan sekali. Aku baca tiga kali."',
      hot: true,
    },
    {
      no: '02', chapter: 'Bab I · paragraf 4',
      text: 'Tiga puluh tahun adalah waktu yang cukup untuk dilupakan oleh seseorang yang menjaga seribu wajah setiap hari.',
      sorotan: 12, comments: 4,
      topReaction: { glyph: '❄', label: 'Pilu', n: 6 },
      preview: 'Bayu Pramudita: "Aku berhenti tiga menit di kalimat ini sebelum lanjut."',
      hot: true,
    },
    {
      no: '03', chapter: 'Bab I · paragraf 2',
      text: 'Anginnya tidak seperti yang kuingat. Lebih hangat, mungkin lebih malas.',
      sorotan: 9, comments: 3,
      topReaction: { glyph: '✦', label: 'Tercerahkan', n: 5 },
      preview: 'Galuh Wijaya: "Cara halus untuk bilang kita yang berubah, bukan dunianya."',
    },
    {
      no: '04', chapter: 'Bab II · paragraf 1',
      text: 'Surat ini sebenarnya untuk Bapak. Tapi Bapak tidak akan pernah membacanya.',
      sorotan: 7, comments: 5,
      topReaction: { glyph: '❄', label: 'Pilu', n: 4 },
      preview: 'Sekar Wangi: "Pembuka bab yang membuatku menutup mata sejenak."',
    },
    {
      no: '05', chapter: 'Bab I · paragraf 4',
      text: 'Pak Mardi — penjaga gerbang yang dulu selalu menyelipkan permen di saku rompiku — tidak ingat aku.',
      sorotan: 6, comments: 2,
      topReaction: { glyph: '♡', label: 'Cinta', n: 4 },
      preview: 'Mbak Yuli: "Apakah Pak Mardi yang dulu di pintu utara?"',
    },
  ];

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
        <span className="smallcaps" style={{ fontSize: 10 }}>← Cerita</span>
        <span className="masthead" style={{ fontSize: 14 }}>Diskusi</span>
        <span className="smallcaps" style={{ fontSize: 10 }}>···</span>
      </div>
      <div className="rule-thin" style={{ margin: '0 18px' }} />

      {/* Story header */}
      <div style={{ padding: '14px 22px 0' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <StoryCover title="Surat dari Pantai Bandengan" author="Tiyas Aria" width={44} height={60}
            palette={{ bg: '#8b3a2a', ink: '#f5e9d8', tag: '#e9b78f' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: 15, color: 'var(--ink)',
              lineHeight: 1.15,
            }}>Surat dari Pantai Bandengan</div>
            <div className="smallcaps" style={{ marginTop: 4, fontSize: 9 }}>oleh Tiyas Aria</div>
          </div>
        </div>
      </div>

      {/* Tabs — Sorotan Kalimat is now ACTIVE */}
      <div style={{
        margin: '18px 22px 0', display: 'flex',
        borderBottom: '0.5px solid var(--ink)',
      }}>
        {[
          { t: 'Diskusi Cerita', sub: 'untuk cerita utuh', n: 24, active: false },
          { t: 'Sorotan Kalimat', sub: 'per kalimat', n: 18, active: true },
        ].map(tab => (
          <div key={tab.t} style={{
            flex: 1, padding: '8px 0 10px', textAlign: 'center',
            borderBottom: tab.active ? '2px solid var(--brick)' : 'none',
            marginBottom: -1,
          }}>
            <div className="masthead" style={{
              fontSize: 14,
              color: tab.active ? 'var(--brick)' : 'var(--ink-mute)',
            }}>{tab.t} <span style={{
              fontFamily: 'var(--font-meta)', fontSize: 10, marginLeft: 2,
              color: tab.active ? 'var(--brick)' : 'var(--ink-faint)',
            }}>{tab.n}</span></div>
            <div style={{
              marginTop: 2, fontFamily: 'var(--font-body)', fontSize: 10.5,
              color: tab.active ? 'var(--ink-soft)' : 'var(--ink-faint)',
              fontStyle: 'italic',
            }}>{tab.sub}</div>
          </div>
        ))}
      </div>

      {/* Helper banner */}
      <div style={{ padding: '14px 22px 0' }}>
        <div style={{
          padding: '10px 12px',
          background: 'var(--paper-2)',
          border: '0.5px dashed var(--ink-mute)',
          display: 'flex', gap: 10, alignItems: 'flex-start',
        }}>
          <span style={{
            fontFamily: 'var(--font-display)', fontSize: 16,
            color: 'var(--brick)', lineHeight: 1,
          }}>"</span>
          <div style={{ flex: 1 }}>
            <div className="smallcaps" style={{ fontSize: 9.5, marginBottom: 2 }}>
              5 kalimat disorot · 18 sorotan · 21 komentar
            </div>
            <div style={{
              fontFamily: 'var(--font-body)', fontSize: 12, lineHeight: 1.4,
              color: 'var(--ink-mute)', fontStyle: 'italic',
            }}>Ketuk satu kalimat untuk melihat diskusi terinci pada kalimat itu.</div>
          </div>
        </div>
      </div>

      {/* Filter row */}
      <div style={{
        padding: '14px 22px 0', display: 'flex',
        justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div className="noscroll" style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
          {['Semua bab', 'Bab I', 'Bab II'].map((t, i) => (
            <div key={t} style={{
              padding: '4px 10px', whiteSpace: 'nowrap',
              background: i === 0 ? 'var(--ink)' : 'transparent',
              color: i === 0 ? 'var(--paper-3)' : 'var(--ink-soft)',
              border: i === 0 ? 'none' : '0.5px solid var(--ink-mute)',
              fontFamily: 'var(--font-meta)', fontSize: 9.5,
            }}>{t}</div>
          ))}
        </div>
        <span className="smallcaps" style={{ fontSize: 9, color: 'var(--brick)' }}>Paling disorot ↓</span>
      </div>

      {/* Highlights list */}
      <div style={{ padding: '14px 22px 0' }}>
        <div className="rule-thin" />
        {highlights.map((h, i) => (
          <div key={i} style={{
            display: 'flex', gap: 14, padding: '16px 0',
            borderBottom: '0.5px solid var(--border)',
            background: h.hot ? 'rgba(139,58,42,0.03)' : 'transparent',
            marginLeft: h.hot ? -8 : 0, marginRight: h.hot ? -8 : 0,
            paddingLeft: h.hot ? 8 : 0, paddingRight: h.hot ? 8 : 0,
          }}>
            {/* number column */}
            <div style={{ minWidth: 28 }}>
              <div className="masthead" style={{
                fontSize: 22, lineHeight: 1, fontStyle: 'italic',
                color: h.hot ? 'var(--brick)' : 'var(--ink-mute)',
              }}>{h.no}</div>
              <div className="smallcaps" style={{
                marginTop: 4, fontSize: 8, color: 'var(--ink-faint)',
              }}>{h.chapter.split(' · ')[0]}</div>
            </div>

            {/* content */}
            <div style={{ flex: 1, minWidth: 0 }}>
              {/* the sentence */}
              <div style={{
                paddingLeft: 12, borderLeft: `2px solid ${h.hot ? 'var(--brick)' : 'var(--ink-mute)'}`,
              }}>
                <p style={{
                  margin: 0, fontFamily: 'var(--font-display)', fontSize: 15.5,
                  lineHeight: 1.35, color: 'var(--ink)', fontStyle: 'italic',
                  textWrap: 'balance',
                }}>"{h.text}"</p>
                <div className="smallcaps" style={{
                  marginTop: 4, fontSize: 8.5, color: 'var(--ink-faint)',
                }}>{h.chapter}</div>
              </div>

              {/* reaction + counts */}
              <div style={{
                marginTop: 10, display: 'flex', alignItems: 'center', gap: 14,
                fontFamily: 'var(--font-meta)', fontSize: 10,
                color: 'var(--ink-mute)',
              }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{
                    fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--brick)',
                  }}>{h.topReaction.glyph}</span>
                  <span style={{ color: 'var(--brick)' }}>{h.topReaction.n}</span>
                  <span style={{
                    fontSize: 7.5, letterSpacing: '0.04em', textTransform: 'uppercase',
                    color: 'var(--brick)',
                  }}>{h.topReaction.label}</span>
                </span>
                <span style={{
                  width: 0.5, height: 12, background: 'var(--ink-faint)',
                }}/>
                <span>❦ {h.sorotan} sorotan</span>
                <span>💬 {h.comments}</span>
              </div>

              {/* preview comment */}
              <div style={{
                marginTop: 8, padding: '6px 10px',
                background: 'var(--paper-2)', borderLeft: '0.5px solid var(--border)',
                fontFamily: 'var(--font-body)', fontSize: 12, lineHeight: 1.4,
                color: 'var(--ink-soft)', fontStyle: 'italic',
              }}>{h.preview}</div>

              <div style={{
                marginTop: 8, fontFamily: 'var(--font-meta)', fontSize: 9.5,
                color: 'var(--brick)', letterSpacing: '0.06em',
              }}>Buka diskusi →</div>
            </div>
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
        <span style={{
          fontFamily: 'var(--font-display)', fontSize: 16,
          color: 'var(--brick)',
        }}>"</span>
        <div style={{
          flex: 1, fontFamily: 'var(--font-body)', fontSize: 13,
          color: 'var(--ink-soft)', fontStyle: 'italic',
        }}>Untuk menyorot kalimat baru, buka cerita dan pilih teks.</div>
        <span style={{
          fontFamily: 'var(--font-meta)', fontSize: 10,
          color: 'var(--brick)', letterSpacing: '0.06em',
        }}>BACA →</span>
      </div>

      <KlasikTabBar active="" />
    </div>
  );
}

Object.assign(window, { KlasikStoryCommentCompose, KlasikStoryDiscussion, CommentLevelsCompare, KlasikStoryHighlights });
