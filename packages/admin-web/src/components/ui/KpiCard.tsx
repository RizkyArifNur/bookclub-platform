export function KpiCard({
  label, value, delta, glyph, warn = false,
}: {
  label: string; value: number | string; delta: string
  glyph: string; warn?: boolean
}) {
  const color = warn ? 'var(--brick)' : 'var(--ink)'
  return (
    <div style={{
      padding: '16px 18px',
      background: 'var(--paper-2)',
      border: '0.5px solid var(--ink)',
      borderTop: `3px solid ${color}`,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span className="smallcaps" style={{ fontSize: 9.5 }}>{label}</span>
        <span style={{ color: 'var(--brick)', fontSize: 13 }}>{glyph}</span>
      </div>
      <div className="masthead" style={{ fontSize: 38, lineHeight: 1, marginTop: 8, color }}>
        {value}
      </div>
      <div style={{
        marginTop: 8, fontFamily: 'var(--font-meta)', fontSize: 10,
        color: warn ? 'var(--brick)' : 'var(--ink-mute)',
      }}>
        {delta}
      </div>
    </div>
  )
}
