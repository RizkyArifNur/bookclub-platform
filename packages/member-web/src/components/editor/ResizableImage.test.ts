import { describe, it, expect } from 'bun:test'
import { Schema } from 'prosemirror-model'
import { EditorState } from 'prosemirror-state'
import { surroundingParagraphPlugin } from './ResizableImage'

const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { content: 'inline*', group: 'block', toDOM: () => ['p', 0] },
    text: { group: 'inline' },
    image: {
      group: 'block',
      atom: true,
      attrs: { src: { default: null }, alt: { default: null }, title: { default: null }, width: { default: null } },
      toDOM: (node) => ['img', { src: node.attrs.src }],
    },
  },
})

function findImagePos(doc: import('prosemirror-model').Node) {
  let found: number | null = null
  doc.descendants((node, pos) => {
    if (node.type.name === 'image') found = pos
  })
  return found
}

describe('surroundingParagraphPlugin + replaceImageSrc simulation', () => {
  it('inserts paragraphs around an image with nothing adjacent, then a later setNodeMarkup updates src without disturbing structure', () => {
    const plugin = surroundingParagraphPlugin('image')
    let state = EditorState.create({ schema, plugins: [plugin] })

    // Simulate inserting an image into an empty paragraph (what setImage does
    // via tiptap's "replace empty textblock" special case in insertContentAt).
    const imageNode = schema.nodes.image.create({ src: 'blob:preview-1' })
    const tr1 = state.tr.replaceWith(0, state.doc.content.size, imageNode)
    state = state.apply(tr1)

    console.log('after insert:', JSON.stringify(state.doc.toJSON()))
    expect(state.doc.childCount).toBe(3) // paragraph, image, paragraph
    expect(state.doc.child(1).type.name).toBe('image')
    expect(state.doc.child(1).attrs.src).toBe('blob:preview-1')

    // Simulate replaceImageSrc: find the image, setNodeMarkup with new src.
    const pos = findImagePos(state.doc)
    expect(pos).not.toBeNull()
    const node = state.doc.nodeAt(pos!)!
    const tr2 = state.tr.setNodeMarkup(pos!, undefined, { ...node.attrs, src: 'https://final.example/img.webp' })
    state = state.apply(tr2)

    console.log('after replace:', JSON.stringify(state.doc.toJSON()))
    expect(state.doc.childCount).toBe(3)
    expect(state.doc.child(1).type.name).toBe('image')
    expect(state.doc.child(1).attrs.src).toBe('https://final.example/img.webp')
  })
})
