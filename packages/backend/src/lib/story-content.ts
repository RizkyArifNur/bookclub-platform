export function extractText(node: any): string {
  if (node.type === 'text') return node.text ?? ''
  return (node.content ?? []).map(extractText).join(' ')
}

export function calcReadMinutes(doc: any): number {
  const words = extractText(doc).trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}
