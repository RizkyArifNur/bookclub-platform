const COLORS = [
  '#8b3a2a','#3a5a8b','#3a8b5a','#7a3a8b','#8b6a2a',
]

function colorFor(name: string): string {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffffffff
  return COLORS[Math.abs(h) % COLORS.length]
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: colorFor(name),
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#f5e9d8', fontFamily: 'var(--font-meta)',
      fontSize: size * 0.36, fontWeight: 500, flexShrink: 0,
    }}>
      {initials}
    </div>
  )
}
