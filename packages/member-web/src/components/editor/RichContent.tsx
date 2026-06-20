import { generateHTML } from '@tiptap/html'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Link from '@tiptap/extension-link'
import { CustomParagraph } from './CustomParagraph'
import { ResizableImage } from './ResizableImage'

const extensions = [
  StarterKit.configure({ paragraph: false }),
  Underline,
  TextAlign.configure({ types: ['heading', 'paragraph'] }),
  Link.configure({ openOnClick: true }),
  ResizableImage,
  CustomParagraph,
]

export function RichContent({ content }: { content: unknown }) {
  const html = generateHTML(content as any, extensions)
  return <div className="rich-content" dangerouslySetInnerHTML={{ __html: html }} />
}
