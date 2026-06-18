'use client'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import CharacterCount from '@tiptap/extension-character-count'
import Placeholder from '@tiptap/extension-placeholder'
import imageCompression from 'browser-image-compression'
import { useEffect, useRef, useState } from 'react'
import type { Editor } from '@tiptap/react'
import { apiClient } from '@/lib/api'
import { CustomParagraph } from './CustomParagraph'
import { validateImageFile } from './imageUtils'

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
      disabled={disabled}
      onPointerDown={(e) => { e.preventDefault(); if (!disabled) onClick() }}
      style={{
        padding: '9px 13px', border: 'none', borderRadius: 3,
        cursor: disabled ? 'default' : 'pointer',
        background: active ? 'var(--ink)' : 'transparent',
        color: active ? 'var(--paper-3)' : 'var(--ink)',
        fontFamily: 'var(--font-meta)', fontSize: 13, letterSpacing: '0.04em', lineHeight: 1,
        minWidth: 40, touchAction: 'manipulation',
        opacity: disabled ? 0.4 : 1,
      }}
    >
      {label}
    </button>
  )
}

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

  const [isUploading, setIsUploading]   = useState(false)
  const [uploadErrors, setUploadErrors] = useState<string[]>([])
  const errorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const mountedRef    = useRef(true)

  const onReadyRef = useRef(onReady)
  useEffect(() => { onReadyRef.current = onReady })
  useEffect(() => { return () => { mountedRef.current = false; if (errorTimerRef.current) clearTimeout(errorTimerRef.current) } }, [])

  useEffect(() => {
    if (editor) onReadyRef.current?.(editor)
  }, [editor])

  if (!editor) return null

  function showErrors(errors: string[]) {
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current)
    setUploadErrors(errors)
    errorTimerRef.current = setTimeout(() => setUploadErrors([]), 4000)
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
    input.multiple = true
    document.body.appendChild(input)
    input.onchange = async () => {
      document.body.removeChild(input)
      const files = Array.from(input.files ?? [])
      if (files.length === 0) return

      const errors: string[] = []
      const validFiles: File[] = []
      for (const file of files) {
        const result = validateImageFile(file)
        if (!result.valid) errors.push(result.error)
        else validFiles.push(file)
      }

      if (validFiles.length === 0) {
        showErrors(errors)
        return
      }

      setIsUploading(true)

      await Promise.all(validFiles.map(async (file) => {
        try {
          const compressed = await imageCompression(file, {
            maxSizeMB: 2,
            maxWidthOrHeight: 2048,
            useWebWorker: true,
            fileType: 'image/webp',
            initialQuality: 0.85,
          })
          const { uploadUrl, publicUrl } = await apiClient<{ uploadUrl: string; publicUrl: string; key: string }>(
            '/media/upload-url',
            { method: 'POST', body: JSON.stringify({ folder: 'story-images', contentType: 'image/webp' }) },
          )
          const res = await fetch(uploadUrl, {
            method: 'PUT',
            body: compressed,
            headers: { 'Content-Type': 'image/webp' },
          })
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          if (!editor!.isDestroyed) {
            editor!.chain().focus().setImage({ src: publicUrl }).run()
          }
        } catch {
          errors.push(`${file.name} gagal diunggah`)
        }
      }))

      if (mountedRef.current) {
        setIsUploading(false)
        if (errors.length > 0) showErrors(errors)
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
      <div style={{
        position: 'sticky', top: 0, zIndex: 10,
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
          <TBtn
            label={isUploading ? '⏳' : '🖼'}
            title="Sisipkan gambar"
            active={false}
            disabled={isUploading}
            onClick={handleImage}
          />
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
        {/* Error strip — only shown when upload errors exist */}
        {uploadErrors.length > 0 && (
          <div style={{ ...row, borderTop: '0.5px solid var(--border)', flexWrap: 'wrap', gap: 8 }}>
            {uploadErrors.map((e, i) => (
              <span key={i} className="smallcaps" style={{ fontSize: 9, color: 'var(--brick)', letterSpacing: '0.06em' }}>
                {e}
              </span>
            ))}
          </div>
        )}
      </div>

      <EditorContent editor={editor} style={{ paddingTop: 14 }} />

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
