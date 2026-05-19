// Pustaka — Klasik · Full design app: 10 member screens + 8 admin screens.

function Phone({ children }) {
  return <IOSDevice width={390} height={780}>{children}</IOSDevice>;
}

function Desktop({ children, url = 'pustaka.id/admin' }) {
  return (
    <ChromeWindow width={1200} height={780} url={url}
      tabs={[{ title: 'Pustaka · Admin' }, { title: 'Bookclub Jepara' }]}
      activeIndex={0}>
      {children}
    </ChromeWindow>
  );
}

function App() {
  return (
    <DesignCanvas>

      {/* Brief */}
      <DCSection id="intro"
        title="Pustaka — Bookclub Jepara · Klasik"
        subtitle="Arah desain final: jurnal sastra klasik. 10 layar member di iOS frame (mobile-first) + 8 layar admin di desktop browser (alat moderasi paling cocok di layar lebar). Semua dalam Bahasa Indonesia, konten spesifik Jepara.">
        <DCArtboard id="brief" label="Sistem Desain" width={760} height={520}>
          <div style={{
            width: '100%', height: '100%', background: '#f5f1ea', color: '#1f1611',
            padding: 36, boxSizing: 'border-box', overflow: 'hidden',
            fontFamily: "'EB Garamond', Georgia, serif",
            display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 32,
          }}>
            <div>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace', fontSize: 10,
                letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8b3a2a',
              }}>Arah Desain</div>
              <h1 style={{
                margin: '6px 0 18px', fontFamily: "'DM Serif Display', Georgia, serif",
                fontSize: 52, lineHeight: 1, fontWeight: 400,
              }}>Klasik.</h1>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: '#3a2e25' }}>
                Seperti membaca jurnal sastra yang baik: serif yang dipilih dengan teliti, hairline rules, drop cap, ornamen fleuron, dan small-caps untuk metadata. Konten Jepara — Pantai Bandengan, Karimunjawa, Tahunan, Mantingan — dalam Bahasa Indonesia.
              </p>

              <div style={{ marginTop: 24 }}>
                <div style={{
                  fontFamily: 'JetBrains Mono, monospace', fontSize: 9.5,
                  letterSpacing: '0.15em', textTransform: 'uppercase',
                  color: '#8b3a2a', marginBottom: 8,
                }}>Tipografi</div>
                <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26, lineHeight: 1 }}>Display</div>
                    <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: '#6b5d52', marginTop: 2 }}>DM SERIF DISPLAY</div>
                  </div>
                  <div>
                    <div style={{ fontFamily: "'EB Garamond', serif", fontSize: 18, lineHeight: 1.3 }}>Tubuh teks naskah</div>
                    <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: '#6b5d52', marginTop: 2 }}>EB GARAMOND</div>
                  </div>
                  <div>
                    <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Metadata · tag</div>
                    <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: '#6b5d52', marginTop: 2 }}>JETBRAINS MONO</div>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 22 }}>
                <div style={{
                  fontFamily: 'JetBrains Mono, monospace', fontSize: 9.5,
                  letterSpacing: '0.15em', textTransform: 'uppercase',
                  color: '#8b3a2a', marginBottom: 8,
                }}>Palet</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[
                    ['#f5f1ea', 'Paper'],
                    ['#1f1611', 'Ink'],
                    ['#8b3a2a', 'Brick'],
                    ['#a98b3d', 'Gold'],
                    ['#3a2a1f', 'Espresso'],
                  ].map(([c, n]) => (
                    <div key={c} style={{ textAlign: 'center' }}>
                      <div style={{
                        width: 56, height: 56, background: c,
                        border: '0.5px solid rgba(0,0,0,0.1)',
                      }}/>
                      <div style={{
                        marginTop: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: 8,
                        letterSpacing: '0.04em', color: '#6b5d52',
                      }}>{n}</div>
                      <div style={{
                        fontFamily: 'JetBrains Mono, monospace', fontSize: 7.5,
                        color: '#a89a8c',
                      }}>{c}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace', fontSize: 9.5,
                letterSpacing: '0.15em', textTransform: 'uppercase',
                color: '#8b3a2a', marginBottom: 8,
              }}>Isi 18 layar</div>
              <div style={{
                fontFamily: "'DM Serif Display', serif", fontSize: 17, marginBottom: 4,
              }}>I. Member · 10 layar</div>
              <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.65 }}>
                <li>Login (Google)</li>
                <li>Pengaturan profil</li>
                <li>Beranda · feed cerita</li>
                <li>Detail cerita + sorot kalimat</li>
                <li>Tulis cerita baru</li>
                <li>Daftar acara</li>
                <li>Detail acara + RSVP</li>
                <li>Rak buku anggota lain</li>
                <li>Pencarian / jelajah</li>
                <li>Profil sendiri + Notifikasi</li>
              </ol>
              <div style={{
                fontFamily: "'DM Serif Display', serif", fontSize: 17, margin: '14px 0 4px',
              }}>II. Admin · 8 layar</div>
              <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.65 }}>
                <li>Dasbor (ikhtisar)</li>
                <li>Daftar anggota</li>
                <li>Detail anggota + tindakan banned</li>
                <li>Antrean moderasi</li>
                <li>Tinjau cerita yang dilaporkan</li>
                <li>Peta anggota + heatmap Jepara</li>
                <li>Daftar acara klub</li>
                <li>Form buat / sunting acara</li>
              </ol>
            </div>
          </div>
        </DCArtboard>
      </DCSection>

      {/* MEMBER · onboarding */}
      <DCSection id="onboard" title="Member · Onboarding" subtitle="Masuk dengan Google · isi lokasi dan rak buku yang sudah dibaca">
        <DCArtboard id="m-login" label="01 · Masuk" width={390} height={780}>
          <Phone><KlasikLogin /></Phone>
        </DCArtboard>
        <DCArtboard id="m-setup" label="02 · Pengaturan Profil" width={390} height={780}>
          <Phone><KlasikProfileSetup /></Phone>
        </DCArtboard>
      </DCSection>

      {/* MEMBER · membaca & menulis */}
      <DCSection id="read" title="Member · Membaca & Menulis" subtitle="Inti aplikasi: feed cerita, baca dengan sorotan kalimat (Medium-style), dan ruang tulis sendiri">
        <DCArtboard id="m-home" label="03 · Beranda" width={390} height={780}>
          <Phone><KlasikHome /></Phone>
        </DCArtboard>
        <DCArtboard id="m-story" label="04 · Detail Cerita" width={390} height={780}>
          <Phone><KlasikStory /></Phone>
        </DCArtboard>
        <DCArtboard id="m-compose" label="05 · Tulis Cerita" width={390} height={780}>
          <Phone><KlasikCompose /></Phone>
        </DCArtboard>
      </DCSection>

      {/* MEMBER · reaksi & komentar */}
      <DCSection id="engage"
        title="Member · Reaksi &amp; Komentar"
        subtitle="Dua tingkat tanggapan yang hidup berdampingan: sorotan per kalimat (Medium-style) dan diskusi untuk cerita utuh. Reaksi sastra: Indah, Membuka, Hangat, Membuat Berpikir, Pilu.">
        <DCArtboard id="m-levels" label="Bagaimana keduanya berbeda" width={760} height={540}>
          <CommentLevelsCompare />
        </DCArtboard>
        <DCArtboard id="m-select" label="05b · Pilih Kalimat" width={390} height={780}>
          <Phone><KlasikHighlightSelect /></Phone>
        </DCArtboard>
        <DCArtboard id="m-comment" label="05c · Komentar Sorotan (per kalimat)" width={390} height={780}>
          <Phone><KlasikCommentCompose /></Phone>
        </DCArtboard>
        <DCArtboard id="m-thread" label="05d · Diskusi Sorotan (per kalimat)" width={390} height={780}>
          <Phone><KlasikHighlightThread /></Phone>
        </DCArtboard>
        <DCArtboard id="m-story-comment" label="05e · Komentar Cerita (cerita utuh)" width={390} height={780}>
          <Phone><KlasikStoryCommentCompose /></Phone>
        </DCArtboard>
        <DCArtboard id="m-story-discuss" label="05f · Diskusi Cerita (cerita utuh)" width={390} height={780}>
          <Phone><KlasikStoryDiscussion /></Phone>
        </DCArtboard>
        <DCArtboard id="m-story-highlights" label="05g · Sorotan Kalimat (daftar)" width={390} height={780}>
          <Phone><KlasikStoryHighlights /></Phone>
        </DCArtboard>
      </DCSection>

      {/* MEMBER · acara */}
      <DCSection id="events" title="Member · Acara" subtitle="Daftar acara kopdar di sekitar Jepara · RSVP menyertakan buku yang dibawa dan lokasi berangkat (info untuk admin)">
        <DCArtboard id="m-events" label="06 · Daftar Acara" width={390} height={780}>
          <Phone><KlasikEvents /></Phone>
        </DCArtboard>
        <DCArtboard id="m-event-detail" label="07 · Detail Acara + RSVP" width={390} height={780}>
          <Phone><KlasikEventDetail /></Phone>
        </DCArtboard>
      </DCSection>

      {/* MEMBER · jelajah & sosial */}
      <DCSection id="social" title="Member · Jelajah & Sosial" subtitle="Pencarian, rak buku anggota lain, profil sendiri, dan notifikasi">
        <DCArtboard id="m-search" label="08 · Jelajah" width={390} height={780}>
          <Phone><KlasikSearch /></Phone>
        </DCArtboard>
        <DCArtboard id="m-bookshelf" label="09 · Rak Anggota" width={390} height={780}>
          <Phone><KlasikBookshelf /></Phone>
        </DCArtboard>
        <DCArtboard id="m-profile" label="10 · Profil Sendiri" width={390} height={780}>
          <Phone><KlasikProfile /></Phone>
        </DCArtboard>
        <DCArtboard id="m-notif" label="10b · Notifikasi" width={390} height={780}>
          <Phone><KlasikNotifications /></Phone>
        </DCArtboard>
      </DCSection>

      {/* ADMIN · pengelolaan */}
      <DCSection id="admin-mgmt"
        title="Admin · Pengelolaan Anggota"
        subtitle="Alat admin di desktop browser — antrian moderasi dan pengelolaan anggota lebih leluasa di layar lebar. Semua tindakan tercatat di Catatan Admin yang dapat dilihat oleh anggota.">
        <DCArtboard id="a-dash" label="11 · Dasbor" width={1200} height={780}>
          <Desktop><AdminDashboard /></Desktop>
        </DCArtboard>
        <DCArtboard id="a-users" label="12 · Daftar Anggota" width={1200} height={780}>
          <Desktop url="pustaka.id/admin/anggota"><AdminUsers /></Desktop>
        </DCArtboard>
        <DCArtboard id="a-user-detail" label="13 · Detail Anggota + Banned" width={1200} height={780}>
          <Desktop url="pustaka.id/admin/anggota/maya-kartika"><AdminUserDetail /></Desktop>
        </DCArtboard>
      </DCSection>

      {/* ADMIN · moderasi */}
      <DCSection id="admin-mod"
        title="Admin · Moderasi Konten"
        subtitle="Antrian laporan + pemeriksa konten dengan tindakan: tegur, sembunyikan, banned. Skor risiko otomatis sebagai sinyal pendukung.">
        <DCArtboard id="a-mod-list" label="14 · Antrean Moderasi" width={1200} height={780}>
          <Desktop url="pustaka.id/admin/cerita/antrean"><AdminModeration /></Desktop>
        </DCArtboard>
        <DCArtboard id="a-mod-detail" label="15 · Tinjau Cerita" width={1200} height={780}>
          <Desktop url="pustaka.id/admin/cerita/antrean/342"><AdminModerationDetail /></Desktop>
        </DCArtboard>
      </DCSection>

      {/* ADMIN · peta */}
      <DCSection id="admin-map"
        title="Admin · Peta Anggota Jepara"
        subtitle="Distribusi 1.284 anggota di 16 kecamatan Kabupaten Jepara — termasuk Karimunjawa. Heatmap menunjukkan pusat kepadatan: Jepara kota, Tahunan, Mlonggo. Sistem mengusulkan lokasi acara berdasarkan jangkauan.">
        <DCArtboard id="a-map" label="16 · Peta + Heatmap" width={1200} height={780}>
          <Desktop url="pustaka.id/admin/peta"><AdminMap /></Desktop>
        </DCArtboard>
      </DCSection>

      {/* ADMIN · acara */}
      <DCSection id="admin-events"
        title="Admin · Pengelolaan Acara"
        subtitle="Buat, sunting, dan kelola acara klub. Form mencakup poster otomatis, kapasitas, dan saran lokasi berdasarkan peta anggota.">
        <DCArtboard id="a-events" label="17 · Daftar Acara" width={1200} height={780}>
          <Desktop url="pustaka.id/admin/acara"><AdminEvents /></Desktop>
        </DCArtboard>
        <DCArtboard id="a-event-form" label="18 · Buat / Sunting Acara" width={1200} height={780}>
          <Desktop url="pustaka.id/admin/acara/baru"><AdminEventForm /></Desktop>
        </DCArtboard>
      </DCSection>

    </DesignCanvas>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
