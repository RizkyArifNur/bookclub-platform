import type { Story } from '../../lib/queries/stories'

export function StoryCard({ story, index }: { story: Story; index: number }) {
  const no = String(index + 1).padStart(2, '0')
  return (
    <div style={{
      display: 'flex', gap: 12, padding: '11px 0',
      borderTop: index === 0 ? 'none' : '1px solid var(--border)',
    }}>
      <div style={{
        fontFamily: 'var(--font-display)', fontStyle: 'italic', fontWeight: 700,
        fontSize: 20, color: 'var(--pink)', minWidth: 24, lineHeight: 1,
      }}>
        {no}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15, lineHeight: 1.15, color: 'var(--ink)' }}>
          {story.title}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
          <span style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)' }}>
            {story.author.name}
          </span>
          {story.visibility === 'INTERNAL' && (
            <span style={{ fontSize: 8, color: 'var(--ink-faint)' }}>● Anggota</span>
          )}
        </div>
        <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-faint)', marginTop: 3 }}>
          {story.readMinutes} mnt baca &nbsp;·&nbsp; {story._count.reactions} reaksi
        </div>
      </div>
    </div>
  )
}
