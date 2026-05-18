export function Fleuron({ color = '#1f1611', size = 18 }: { color?: string; size?: number }) {
  return (
    <svg width={size * 3} height={size} viewBox="0 0 60 20" style={{ display: 'block' }}>
      <line x1="0" y1="10" x2="22" y2="10" stroke={color} strokeWidth="0.5" />
      <line x1="38" y1="10" x2="60" y2="10" stroke={color} strokeWidth="0.5" />
      <path d="M30 4 Q33 7 30 10 Q27 7 30 4 M30 16 Q27 13 30 10 Q33 13 30 16" fill={color} />
      <circle cx="30" cy="10" r="1.2" fill={color} />
    </svg>
  )
}
