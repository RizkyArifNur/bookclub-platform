export function extractText(node: any): string {
  if (node.type === 'text') return node.text ?? ''
  return (node.content ?? []).map(extractText).join(' ')
}

export function wordCount(doc: any): number {
  return extractText(doc).trim().split(/\s+/).filter(Boolean).length
}

export function calcReadMinutes(doc: any): number {
  const words = wordCount(doc)
  return Math.max(1, Math.round(words / 200))
}
