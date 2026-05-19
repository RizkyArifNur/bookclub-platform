'use client'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import CharacterCount from '@tiptap/extension-character-count'
import Placeholder from '@tiptap/extension-placeholder'
import { useEffect } from 'react'
import type { Editor } from '@tiptap/react'
import { apiClient } from '@/lib/api'
import { CustomParagraph } from './CustomParagraph'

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
      onPointerDown={(e) => { e.preventDefault(); onClick() }}
      style={{
        padding: '9px 13px', border: 'none', borderRadius: 3,
        cursor: 'pointer',
        background: active ? 'var(--ink)' : 'transparent',
        color: active ? 'var(--paper-3)' : 'var(--ink)',
        fontFamily: 'var(--font-meta)', fontSize: 13, letterSpacing: '0.04em', lineHeight: 1,
        minWidth: 40, touchAction: 'manipulation',
      }}
    >
      {label}
    </button>
  )
}

/* alignSelf stretch + vertical margin = visible separator that auto-fits row height */
const Sep = () => (
  <div style={{
    width: 1,
    alignSelf: 'stretch',
    margin: '6px 6px',
    background: 'var(--ink-mute)',
    flexShrink: 0,
  }} />
)

export function RichEditor({ onReady, onUpdate }: RichEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ paragraph: false }),
      CustomParagraph,
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Link.configure({ openOnClick: false }),
      Image,
      CharacterCount,
      Placeholder.configure({ placeholder: 'Mulai menulis...' }),
    ],
    editorProps: {
      attributes: {
        style: [
          'outline: none',
          'min-height: calc(100svh - 300px)',
          'font-family: var(--font-body)',
          'font-size: 16px',
          'line-height: 1.2',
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

  const words = editor.storage.characterCount.words()
  const chars  = editor.storage.characterCount.characters()

  const row: React.CSSProperties = {
    display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2,
    padding: '4px 22px',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Unified sticky toolbar — single element so both rows stick together */}
      <div style={{
        position: 'sticky', top: 56, zIndex: 10,
        background: 'var(--paper-2)',
        borderBottom: '0.5px solid var(--border)',
        marginLeft: -22, marginRight: -22,
      }}>
        {/* Block-format row */}
        <div style={row}>
          <TBtn label="¶" title="Normal" active={!editor.isActive('heading')}
            onClick={() => editor.chain().focus().setParagraph().run()} />
          <TBtn label="H1" title="Heading 1" active={editor.isActive('heading', { level: 1 })}
            onClick={() => editor.chain().focus().setHeading({ level: 1 }).run()} />
          <TBtn label="H2" title="Heading 2" active={editor.isActive('heading', { level: 2 })}
            onClick={() => editor.chain().focus().setHeading({ level: 2 }).run()} />
          <TBtn label="H3" title="Heading 3" active={editor.isActive('heading', { level: 3 })}
            onClick={() => editor.chain().focus().setHeading({ level: 3 }).run()} />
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
          <TBtn label="⇥" title="Rata kanan" active={editor.isActive({ textAlign: 'right' })}
            onClick={() => editor.chain().focus().setTextAlign('right').run()} />
          <TBtn label="≣" title="Rata kiri-kanan" active={editor.isActive({ textAlign: 'justify' })}
            onClick={() => editor.chain().focus().setTextAlign('justify').run()} />
          <Sep />
          <TBtn label="🖼" title="Sisipkan gambar" active={false}
            onClick={handleImage} />
        </div>
        {/* Inline-format row */}
        <div style={{ ...row, borderTop: '0.5px solid var(--border)' }}>
          <TBtn label="B" title="Tebal" active={editor.isActive('bold')}
            onClick={() => editor.chain().focus().toggleBold().run()} />
          <TBtn label="I" title="Miring" active={editor.isActive('italic')}
            onClick={() => editor.chain().focus().toggleItalic().run()} />
          <TBtn label="U" title="Garis bawah" active={editor.isActive('underline')}
            onClick={() => editor.chain().focus().toggleUnderline().run()} />
          <TBtn label="S" title="Coret" active={editor.isActive('strike')}
            onClick={() => editor.chain().focus().toggleStrike().run()} />
          <Sep />
          <TBtn label="🔗" title="Tautan" active={editor.isActive('link')}
            onClick={handleLink} />
          <Sep />
          <TBtn label="Tab" title="Sisipkan inden" active={false}
            onClick={() => editor.chain().focus().insertContent('\t').run()} />
        </div>
      </div>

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
