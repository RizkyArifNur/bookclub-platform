import Image from '@tiptap/extension-image'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { Plugin, PluginKey } from 'prosemirror-state'
import { ResizableImageView } from './ResizableImageView'

// Plain images are leaf nodes with no guaranteed text position next to them.
// When one ends up with nothing adjacent (e.g. inserted at the end of the
// doc), ProseMirror's selection resolution falls back to a NodeSelection on
// the image itself — no visible caret, and typing replaces the image. This
// plugin keeps a paragraph on both sides of every image so a text cursor is
// always reachable.
export const surroundingParagraphPlugin = (imageTypeName: string) =>
  new Plugin({
    key: new PluginKey('imageSurroundingParagraph'),
    appendTransaction: (transactions, _oldState, newState) => {
      if (!transactions.some((tr) => tr.docChanged)) return null

      const { doc, schema } = newState
      const paragraphType = schema.nodes.paragraph
      const positions = new Set<number>()

      doc.descendants((node, pos) => {
        if (node.type.name !== imageTypeName) return

        const after = pos + node.nodeSize
        const nodeAfter = doc.nodeAt(after)
        if (!nodeAfter || !nodeAfter.isTextblock) positions.add(after)

        const nodeBefore = doc.resolve(pos).nodeBefore
        if (!nodeBefore || !nodeBefore.isTextblock) positions.add(pos)
      })

      if (positions.size === 0) return null

      const tr = newState.tr
      Array.from(positions)
        .sort((a, b) => b - a)
        .forEach((pos) => tr.insert(pos, paragraphType.create()))
      return tr
    },
  })

export const ResizableImage = Image.extend({
  atom: true,

  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (el) => {
          const w = el.style.width || el.getAttribute('width')
          return w ? parseInt(w, 10) : null
        },
        renderHTML: (attrs) => (attrs.width ? { style: `width: ${attrs.width}px` } : {}),
      },
    }
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageView)
  },

  addProseMirrorPlugins() {
    return [surroundingParagraphPlugin(this.name)]
  },
})
