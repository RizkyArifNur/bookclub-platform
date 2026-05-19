const MAP: Record<string, { label: string; color: string }> = {
  ACTIVE:  { label: 'Aktif',      color: 'var(--ink-soft)' },
  FROZEN:  { label: 'Dibekukan',  color: '#a85c2a' },
  BANNED:  { label: 'Dibanned',   color: 'var(--brick)' },
}

export function StatusBadge({ status }: { status: string }) {
  const cfg = MAP[status] ?? { label: status, color: 'var(--ink-mute)' }
  return (
    <span style={{
      display: 'inline-block', padding: '3px 8px',
      fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.04em',
      border: `0.5px solid ${cfg.color}`, color: cfg.color,
      textTransform: 'uppercase',
    }}>
      {cfg.label}
    </span>
  )
}
