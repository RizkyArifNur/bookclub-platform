'use client'
import { useEditor, EditorContent, BubbleMenu } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import CharacterCount from '@tiptap/extension-character-count'
import Placeholder from '@tiptap/extension-placeholder'
import { DropCap } from './DropCap'
import { useEffect } from 'react'
import type { Editor } from '@tiptap/react'
import { apiClient } from '@/lib/api'

interface RichEditorProps {
  onReady?: (editor: Editor) => void
  onUpdate?: (editor: Editor) => void
}

function TBtn({ label, title, active, onClick }: {
  label: string; title?: string; active: boolean; onClick: () => void
}) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => { e.preventDefault(); onClick() }}
      style={{
        padding: '4px 8px', border: 'none', cursor: 'pointer', borderRadius: 2,
        background: active ? 'var(--ink)' : 'transparent',
        color: active ? 'var(--paper-3)' : 'var(--ink)',
        fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.04em', lineHeight: 1,
      }}
    >
      {label}
    </button>
  )
}

function BBtn({ label, active, onClick, bold: isBold, italic: isItalic, underline: isUnder, strike: isStrike }: {
  label: string; active: boolean; onClick: () => void
  bold?: boolean; italic?: boolean; underline?: boolean; strike?: boolean
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); onClick() }}
      style={{
        padding: '5px 9px', border: 'none', cursor: 'pointer', fontSize: 12, lineHeight: 1,
        background: active ? 'var(--paper-3)' : 'transparent',
        color: active ? 'var(--ink)' : 'var(--paper-3)',
        fontWeight: isBold ? 'bold' : 'normal',
        fontStyle: isItalic ? 'italic' : 'normal',
        textDecoration: isUnder ? 'underline' : isStrike ? 'line-through' : 'none',
      }}
    >
      {label}
    </button>
  )
}

const Sep = () => (
  <div style={{ width: 1, height: 18, background: 'var(--border)', margin: '0 2px', alignSelf: 'center' }} />
)

export function RichEditor({ onReady, onUpdate }: RichEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ paragraph: false }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Link.configure({ openOnClick: false }),
      Image,
      CharacterCount,
      Placeholder.configure({ placeholder: 'Mulai menulis...' }),
      DropCap,
    ],
    editorProps: {
      attributes: {
        style: [
          'outline: none',
          'min-height: calc(100svh - 260px)',
          'font-family: var(--font-body)',
          'font-size: 16px',
          'line-height: 1.7',
          'color: var(--ink-soft)',
        ].join('; '),
      },
    },
    onUpdate: ({ editor }) => onUpdate?.(editor),
  })

  useEffect(() => {
    if (editor) onReady?.(editor)
  }, [editor])

  if (!editor) return null

  function blockType() {
    if (editor!.isActive('heading', { level: 1 })) return '1'
    if (editor!.isActive('heading', { level: 2 })) return '2'
    if (editor!.isActive('heading', { level: 3 })) return '3'
    return 'p'
  }

  function setBlock(v: string) {
    if (v === 'p') editor!.chain().focus().setParagraph().run()
    else editor!.chain().focus().setHeading({ level: parseInt(v) as 1 | 2 | 3 }).run()
  }

  function handleLink() {
    const prev = editor!.getAttributes('link').href ?? ''
    const url = window.prompt('URL:', prev)
    if (url === null) return
    if (url === '') editor!.chain().focus().extendMarkRange('link').unsetLink().run()
    else editor!.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  async function handleImage() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      try {
        const { uploadUrl, publicUrl } = await apiClient<{ uploadUrl: string; publicUrl: string }>(
          '/media/upload-url',
          { method: 'POST', body: JSON.stringify({ filename: file.name, contentType: file.type }) },
        )
        const uploadRes = await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } })
        if (!uploadRes.ok) throw new Error('Upload gagal')
        editor!.chain().focus().setImage({ src: publicUrl }).run()
      } catch {
        alert('Gagal mengunggah gambar. Silakan coba lagi.')
      }
    }
    input.click()
  }

  function toggleDropCap() {
    const isActive = editor!.isActive('paragraph', { dropcap: true })
    editor!.chain().focus().updateAttributes('paragraph', { dropcap: !isActive }).run()
  }

  const words = editor.storage.characterCount.words()
  const chars  = editor.storage.characterCount.characters()

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Fixed top toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2,
        padding: '6px 8px', background: 'var(--paper-2)',
        borderBottom: '0.5px solid var(--border)',
        position: 'sticky', top: 56, zIndex: 10,
        marginLeft: -22, marginRight: -22,
        paddingLeft: 22, paddingRight: 22,
      }}>
        <select
          value={blockType()}
          onChange={(e) => setBlock(e.target.value)}
          style={{
            fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.04em',
            background: 'transparent', border: '0.5px solid var(--ink-mute)',
            padding: '3px 4px', color: 'var(--ink)', cursor: 'pointer',
          }}
        >
          <option value="p">Normal</option>
          <option value="1">Heading 1</option>
          <option value="2">Heading 2</option>
          <option value="3">Heading 3</option>
        </select>
        <Sep />
        <TBtn label="❝" title="Blockquote" active={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()} />
        <TBtn label="⁂" title="Pemisah adegan" active={false}
          onClick={() => editor.chain().focus().setHorizontalRule().run()} />
        <TBtn label="•" title="Daftar poin" active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()} />
        <TBtn label="1." title="Daftar nomor" active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()} />
        <Sep />
        <TBtn label="⇤" title="Rata kiri" active={editor.isActive({ textAlign: 'left' })}
          onClick={() => editor.chain().focus().setTextAlign('left').run()} />
        <TBtn label="≡" title="Tengah" active={editor.isActive({ textAlign: 'center' })}
          onClick={() => editor.chain().focus().setTextAlign('center').run()} />
        <Sep />
        <TBtn label="A↓" title="Drop cap" active={editor.isActive('paragraph', { dropcap: true })}
          onClick={toggleDropCap} />
        <Sep />
        <TBtn label="🖼" title="Sisipkan gambar" active={false}
          onClick={handleImage} />
      </div>

      {/* Bubble menu */}
      <BubbleMenu editor={editor} tippyOptions={{ duration: 80 }}>
        <div style={{
          display: 'flex', background: 'var(--ink)', borderRadius: 2, overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
        }}>
          <BBtn label="B" bold    active={editor.isActive('bold')}      onClick={() => editor.chain().focus().toggleBold().run()} />
          <BBtn label="I" italic  active={editor.isActive('italic')}    onClick={() => editor.chain().focus().toggleItalic().run()} />
          <BBtn label="U" underline active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()} />
          <BBtn label="S" strike  active={editor.isActive('strike')}    onClick={() => editor.chain().focus().toggleStrike().run()} />
          <BBtn label="🔗"        active={editor.isActive('link')}      onClick={handleLink} />
        </div>
      </BubbleMenu>

      {/* Editor content */}
      <EditorContent editor={editor} style={{ paddingTop: 14 }} />

      {/* Status bar */}
      <div style={{
        marginTop: 12, paddingTop: 10, borderTop: '0.5px solid var(--border)',
        fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.06em',
        textTransform: 'uppercase', color: 'var(--ink-mute)',
      }}>
        {words.toLocaleString('id-ID')} kata · {chars.toLocaleString('id-ID')} karakter
      </div>
    </div>
  )
}
