'use client'
import { useEditor, EditorContent } from '@tiptap/react'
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

function TBtn({ label, title, active, disabled, onClick }: {
  label: string; title?: string; active: boolean; disabled?: boolean; onClick: () => void
}) {
  return (
    <button
      type="button"
      title={title}
      onPointerDown={(e) => { e.preventDefault(); if (!disabled) onClick() }}
      style={{
        padding: '9px 13px', border: 'none', borderRadius: 3,
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.35 : 1,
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

const Sep = () => (
  <div style={{ width: 1, height: 22, background: 'var(--ink-faint)', margin: '0 3px', alignSelf: 'center', flexShrink: 0 }} />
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
          'min-height: calc(100svh - 300px)',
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

  const { $anchor } = editor.state.selection
  const curNode = $anchor.node()
  const dropCapActive = editor.isActive('paragraph', { dropcap: true })
  // Disable enabling drop cap once paragraph already has text; can still remove it
  const dropCapDisabled = !dropCapActive && curNode?.type.name === 'paragraph' && (curNode.textContent?.length ?? 0) > 0

  const toolbarStyle: React.CSSProperties = {
    display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1,
    padding: '4px 22px', background: 'var(--paper-2)',
    borderBottom: '0.5px solid var(--border)',
    position: 'sticky', top: 56, zIndex: 10,
    marginLeft: -22, marginRight: -22,
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Block-format toolbar row */}
      <div style={toolbarStyle}>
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
        <Sep />
        <TBtn label="A↓" title="Drop cap" active={dropCapActive} disabled={dropCapDisabled}
          onClick={toggleDropCap} />
        <Sep />
        <TBtn label="🖼" title="Sisipkan gambar" active={false}
          onClick={handleImage} />
      </div>

      {/* Inline-format toolbar row */}
      <div style={{ ...toolbarStyle, top: 56, borderTop: 'none' }}>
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
