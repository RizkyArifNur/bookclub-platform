export function Skeleton({
  width = '100%',
  height = 14,
  borderRadius = 0,
  style,
}: {
  width?: number | string
  height?: number | string
  borderRadius?: number | string
  style?: React.CSSProperties
}) {
  return (
    <div
      className="skeleton-pulse"
      style={{ width, height, borderRadius, background: 'var(--paper-3)', ...style }}
    />
  )
}
