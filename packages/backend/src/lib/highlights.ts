import { prisma } from './prisma'

/**
 * After a story's content changes, mark highlights whose source text
 * no longer matches as isEdited = true.
 * Called inside PATCH /stories/:id before saving new content.
 */
export async function markEditedHighlights(
  storyId: string,
  oldContent: string,
  newContent: string
): Promise<void> {
  const highlights = await prisma.highlight.findMany({
    where: { storyId, isEdited: false },
    select: { id: true, startOffset: true, endOffset: true },
  })

  const toMark: string[] = []
  for (const h of highlights) {
    const oldSlice = oldContent.slice(h.startOffset, h.endOffset)
    const newSlice = newContent.slice(h.startOffset, h.endOffset)
    if (oldSlice !== newSlice) toMark.push(h.id)
  }

  if (toMark.length > 0) {
    await prisma.highlight.updateMany({
      where: { id: { in: toMark } },
      data:  { isEdited: true },
    })
  }
}
