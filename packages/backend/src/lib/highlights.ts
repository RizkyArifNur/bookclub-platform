import { prisma } from './prisma'
import { extractText } from './story-content'

export async function markEditedHighlights(
  storyId: string,
  oldDoc: any,
  newDoc: any,
): Promise<void> {
  const highlights = await prisma.highlight.findMany({
    where: { storyId, isEdited: false },
    select: { id: true, startOffset: true, endOffset: true },
  })

  const oldText = extractText(oldDoc)
  const newText = extractText(newDoc)

  const toMark: string[] = []
  for (const h of highlights) {
    if (oldText.slice(h.startOffset, h.endOffset) !== newText.slice(h.startOffset, h.endOffset)) {
      toMark.push(h.id)
    }
  }

  if (toMark.length > 0) {
    await prisma.highlight.updateMany({
      where: { id: { in: toMark } },
      data:  { isEdited: true },
    })
  }
}
