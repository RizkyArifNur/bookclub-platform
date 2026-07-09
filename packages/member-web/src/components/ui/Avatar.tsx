const BUBBLES = [
  { bg: '#ff4fa8', fg: '#141414' },
  { bg: '#c4f24a', fg: '#141414' },
  { bg: '#bfa4f6', fg: '#141414' },
  { bg: '#141414', fg: '#f1efe9' },
]

const STOP_WORDS = new Set([
  'dan', 'di', 'ke', 'dari', 'yang', 'dengan', 'untuk', 'dalam',
  'itu', 'ini', 'pada', 'adalah', 'atau', 'juga', 'oleh', 'saat',
  'the', 'a', 'an', 'of', 'in', 'on', 'at', 'to', 'by', 'for',
  'as', 'is', 'it', 'its', 'dan', 'se', 'tak',
])

function hashString(s: string): number {
  return s.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
}

function extractWord(title: string): string {
  const words = title.split(/\s+/).filter(w => w.length > 0)
  const meaningful = words.filter(w => !STOP_WORDS.has(w.toLowerCase()) && w.length > 1)
  const word = (meaningful[0] ?? words[0] ?? title).replace(/[^a-zA-Z0-9À-ž]/g, '')
  return word.slice(0, 5)
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const hash = hashString(name || 'A')
  const { bg, fg } = BUBBLES[hash % BUBBLES.length]
  const initials = (name || '?')
    .split(' ')
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div
      style={{
        width:          size,
        height:         size,
        borderRadius:   '50%',
        background:     bg,
        color:          fg,
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        fontSize:       size * 0.36,
        fontFamily:     'var(--font-display)',
        fontWeight:     800,
        flexShrink:     0,
        lineHeight:     1,
      }}
    >
      {initials}
    </div>
  )
}

export function StoryBubble({ title, size = 44 }: { title: string; size?: number }) {
  const hash = hashString(title || 'x')
  const { bg, fg } = BUBBLES[hash % BUBBLES.length]
  const word = extractWord(title)

  return (
    <div
      style={{
        width:          size,
        height:         size,
        borderRadius:   '50%',
        background:     bg,
        color:          fg,
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        fontSize:       Math.max(9, size * 0.24),
        fontFamily:     'var(--font-display)',
        fontStyle:      'italic',
        fontWeight:     600,
        flexShrink:     0,
        textAlign:      'center',
        padding:        '0 4px',
        lineHeight:     1.15,
      }}
    >
      {word}
    </div>
  )
}
