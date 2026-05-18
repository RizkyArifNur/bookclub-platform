const PALETTES = [
  { bg: '#8b3a2a', fg: '#f5e9d8' },
  { bg: '#3a5a8b', fg: '#e8f0f8' },
  { bg: '#2a6b3a', fg: '#e0f0e3' },
  { bg: '#6b4f2a', fg: '#f5ead8' },
  { bg: '#4a2a6b', fg: '#e8dff5' },
]

function hashName(name: string): number {
  return name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const { bg, fg } = PALETTES[hashName(name) % PALETTES.length]
  const initials = name
    .split(' ')
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div
      style={{
        width:           size,
        height:          size,
        borderRadius:    '50%',
        background:      bg,
        color:           fg,
        display:         'flex',
        alignItems:      'center',
        justifyContent:  'center',
        fontSize:        size * 0.38,
        fontFamily:      'var(--font-meta, JetBrains Mono, monospace)',
        fontWeight:      500,
        letterSpacing:   '0.03em',
        flexShrink:      0,
      }}
    >
      {initials}
    </div>
  )
}
