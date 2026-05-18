export function Rule({ thin = false, style }: { thin?: boolean; style?: React.CSSProperties }) {
  return (
    <hr
      className={thin ? 'rule-thin' : 'rule'}
      style={{ margin: 0, ...style }}
    />
  )
}
