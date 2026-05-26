import { Rule } from './Rule'

export function Masthead({ edition, date }: { edition?: string; date?: string }) {
  const today = date ?? new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <div style={{ padding: '12px 22px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        {edition && <span className="smallcaps">{edition}</span>}
        <span className="smallcaps">{today}</span>
      </div>
      <Rule />
      <h1 className="masthead" style={{ fontSize: 44, lineHeight: 1, textAlign: 'center', letterSpacing: '0.01em', margin: '6px 0' }}>
        Pustaka
      </h1>
      <div className="smallcaps" style={{ textAlign: 'center', marginBottom: 4 }}>
        Bookdate Jepara &nbsp;·&nbsp; Sastra &amp; Komunitas
      </div>
      <Rule />
      <Rule thin style={{ marginTop: 2 }} />
    </div>
  )
}
