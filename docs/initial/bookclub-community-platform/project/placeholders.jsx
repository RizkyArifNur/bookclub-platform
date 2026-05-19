// Shared placeholder components: story covers, avatars, image slots.
// Story "covers" are tarot-card style colored cards with title typeset on them.

const COVER_PALETTES = [
  { bg: '#8b3a2a', ink: '#f5e9d8', tag: '#e9b78f' }, // brick
  { bg: '#2d4a3e', ink: '#e7d9b4', tag: '#9bb5a2' }, // forest
  { bg: '#3a2a1f', ink: '#e8c97a', tag: '#c79f4b' }, // espresso
  { bg: '#d9bf83', ink: '#3a2a1f', tag: '#8c6a30' }, // ochre
  { bg: '#1f3a4d', ink: '#e9d8b9', tag: '#8da4b3' }, // indigo
  { bg: '#c9d1c1', ink: '#2d3a2a', tag: '#5d7a5e' }, // sage
  { bg: '#efe0c2', ink: '#5a3a20', tag: '#a87a3a' }, // cream
];

function pickPalette(seed) {
  let h = 0;
  for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return COVER_PALETTES[h % COVER_PALETTES.length];
}

// StoryCover — title typeset on a colored card. Use for both list thumbs and hero.
function StoryCover({ title, author, palette, width = 96, height = 132, ornament = 'rule', font = "'DM Serif Display', Georgia, serif" }) {
  const p = palette || pickPalette(title);
  return (
    <div style={{
      width, height, background: p.bg, color: p.ink, borderRadius: 4,
      display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      padding: width < 90 ? '10px 8px' : '12px 10px',
      position: 'relative', overflow: 'hidden',
      fontFamily: font,
      boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06), 0 1px 3px rgba(20,10,5,0.18)',
    }}>
      <div style={{
        fontSize: 8, letterSpacing: '0.18em', textTransform: 'uppercase',
        fontFamily: "'JetBrains Mono', monospace", opacity: 0.7,
      }}>Pustaka</div>
      <div style={{
        fontSize: width < 90 ? 13 : 16, lineHeight: 1.05,
        fontWeight: 400, textWrap: 'balance',
      }}>{title}</div>
      <div>
        {ornament === 'rule' && (
          <div style={{ height: 0.5, background: p.ink, opacity: 0.5, marginBottom: 6, width: '38%' }} />
        )}
        {ornament === 'dot' && (
          <div style={{ width: 4, height: 4, borderRadius: 2, background: p.ink, opacity: 0.7, marginBottom: 6 }} />
        )}
        <div style={{
          fontSize: 9, letterSpacing: '0.08em',
          fontFamily: "'JetBrains Mono', monospace", opacity: 0.85,
        }}>{author}</div>
      </div>
    </div>
  );
}

// Avatar — initial circle. Subtle warm tones.
function Avatar({ name = 'A B', size = 28, ring = false, ringColor = '#8b3a2a' }) {
  const initials = name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
  const p = pickPalette(name);
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: p.bg, color: p.ink,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'EB Garamond', Georgia, serif",
      fontSize: size * 0.42, fontWeight: 500,
      flexShrink: 0,
      boxShadow: ring ? `0 0 0 2px ${ringColor}, 0 0 0 4px #f5f1ea` : 'none',
    }}>{initials}</div>
  );
}

// Striped placeholder — when a real image is intended but unavailable
function ImageSlot({ width = '100%', height = 120, label = 'image', radius = 4 }) {
  return (
    <div style={{
      width, height, borderRadius: radius,
      background: 'repeating-linear-gradient(135deg, #e5dccc 0 6px, #d9cfbf 6px 12px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'JetBrains Mono', monospace", fontSize: 9, letterSpacing: '0.15em',
      textTransform: 'uppercase', color: '#6b5d52',
    }}>{label}</div>
  );
}

Object.assign(window, {
  StoryCover, Avatar, ImageSlot, pickPalette, COVER_PALETTES,
});
