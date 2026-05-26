import { Avatar } from '../ui/Avatar'
import type { Story } from '../../lib/queries/stories'

export function StoryCard({ story, index }: { story: Story; index: number }) {
  const no = String(index + 1).padStart(2, '0')
  return (
    <div style={{ display: 'flex', gap: 12, padding: '12px 0', borderTop: index === 0 ? 'none' : '0.5px solid var(--border)' }}>
      <div className="masthead" style={{ fontSize: 22, color: 'var(--brick)', minWidth: 28, lineHeight: 1, fontStyle: 'italic' }}>
        {no}
      </div>
      <div style={{ flex: 1 }}>
        <div className="masthead" style={{ fontSize: 17, lineHeight: 1.15, color: 'var(--ink)' }}>{story.title}</div>
        <div className="smallcaps" style={{ marginTop: 4, display: 'flex', gap: 8, alignItems: 'center' }}>
          {story.author.name}
          {story.visibility === 'INTERNAL' && <span style={{ fontSize: 8, color: 'var(--ink-mute)' }}>◉ Anggota</span>}
        </div>
        <div style={{ marginTop: 6, fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-mute)', letterSpacing: '0.04em' }}>
          {story.readMinutes} mnt baca &nbsp;·&nbsp; {story._count.reactions} reaksi &nbsp;·&nbsp; {story._count.comments} komentar
        </div>
      </div>
    </div>
  )
}
