import { Paragraph } from '@tiptap/extension-paragraph'

export const CustomParagraph = Paragraph.extend({
  name: 'paragraph',

  addAttributes() {
    return {
      ...this.parent?.(),
      dropcap: {
        default: false,
        keepOnSplit: false,
        parseHTML: (el) => el.classList.contains('drop-cap'),
        renderHTML: (attrs) => (attrs.dropcap ? { class: 'drop-cap' } : {}),
      },
    }
  },
})
