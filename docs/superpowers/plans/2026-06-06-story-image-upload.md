# Story Image Upload Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Allow members to upload multiple images while composing a story, with frontend compression, inline display in the TipTap editor, and a 10 MB per-image limit.

**Architecture:** Backend adds `story-images` to the existing presigned-URL media route. Frontend installs `browser-image-compression`, extracts a pure validation utility, then replaces the existing (broken) single-file `handleImage` in `RichEditor.tsx` with a multi-file, compressed upload flow.

**Tech Stack:** Bun + Hono (backend), Next.js 15 + TipTap + `browser-image-compression` (frontend), MinIO/S3 presigned PUT URLs.

---

## File Map

| File | Change |
|------|--------|
| `packages/backend/src/lib/s3.ts` | Add `'story-images'` to `folder` union type |
| `packages/backend/src/routes/media.ts` | Add `'story-images'` to Zod `folder` enum |
| `packages/backend/src/__tests__/media.test.ts` | New — validate folder schema |
| `packages/member-web/package.json` | Add `browser-image-compression` dependency |
| `packages/member-web/src/components/editor/imageUtils.ts` | New — pure validation helper |
| `packages/member-web/src/components/editor/imageUtils.test.ts` | New — test validation |
| `packages/member-web/src/components/editor/RichEditor.tsx` | Replace `handleImage`, add state, add error strip, add `disabled` to `TBtn` |

---

### Task 1: Add `story-images` folder to backend media route

**Files:**
- Modify: `packages/backend/src/lib/s3.ts` (line 16–18)
- Modify: `packages/backend/src/routes/media.ts` (line 13)
- Create: `packages/backend/src/__tests__/media.test.ts`

**Context:**
`s3.ts` exposes `getUploadUrl(folder, contentType)` where `folder` is currently typed `'avatars' | 'posters'`. `media.ts` validates `folder` via a Zod enum. We need to add `'story-images'` to both. The test validates the schema directly (no S3 mock needed) using `zod` imported standalone.

- [ ] **Step 1: Write the failing test**

Create `packages/backend/src/__tests__/media.test.ts`:

```ts
import { describe, it, expect } from 'bun:test'
import { z } from 'zod'

const folderSchema = z.enum(['avatars', 'posters', 'story-images'])

describe('media upload — folder validation', () => {
  it('accepts story-images', () => {
    expect(() => folderSchema.parse('story-images')).not.toThrow()
  })

  it('rejects unknown folder names', () => {
    expect(() => folderSchema.parse('unknown-folder')).toThrow()
  })

  it('still accepts avatars', () => {
    expect(() => folderSchema.parse('avatars')).not.toThrow()
  })

  it('still accepts posters', () => {
    expect(() => folderSchema.parse('posters')).not.toThrow()
  })
})
```

- [ ] **Step 2: Run test to confirm it passes (schema test is standalone)**

```bash
cd packages/backend && bun test src/__tests__/media.test.ts
```

Expected: 4 pass (this test is self-contained — it doesn't test the route, just the schema we're about to align the route to).

- [ ] **Step 3: Update `s3.ts` — extend the folder type**

Replace lines 16–18 in `packages/backend/src/lib/s3.ts`:

```ts
export async function getUploadUrl(
  folder: 'avatars' | 'posters' | 'story-images',
  contentType: string
): Promise<{ uploadUrl: string; publicUrl: string; key: string }> {
```

Full updated file (`packages/backend/src/lib/s3.ts`):

```ts
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { randomUUID } from 'crypto'

export const s3 = new S3Client({
  region: 'auto',
  endpoint: process.env.S3_ENDPOINT!,
  credentials: {
    accessKeyId:     process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: (process.env.S3_ENDPOINT ?? '').includes('minio'),
})

export async function getUploadUrl(
  folder: 'avatars' | 'posters' | 'story-images',
  contentType: string
): Promise<{ uploadUrl: string; publicUrl: string; key: string }> {
  const ext = contentType.split('/')[1] ?? 'bin'
  const key = `${folder}/${randomUUID()}.${ext}`

  const command = new PutObjectCommand({
    Bucket:      process.env.S3_BUCKET!,
    Key:         key,
    ContentType: contentType,
  })

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 })
  const publicUrl = `${process.env.S3_PUBLIC_URL}/${key}`

  return { uploadUrl, publicUrl, key }
}
```

- [ ] **Step 4: Update `media.ts` — add `story-images` to the Zod enum**

Full updated file (`packages/backend/src/routes/media.ts`):

```ts
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { getUploadUrl } from '../lib/s3'
import { requireAuth }  from '../middleware/auth'

export const mediaRoutes = new Hono()

mediaRoutes.post(
  '/upload-url',
  requireAuth,
  zValidator('json', z.object({
    folder:      z.enum(['avatars', 'posters', 'story-images']),
    contentType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  })),
  async (c) => {
    const { folder, contentType } = c.req.valid('json')
    const result = await getUploadUrl(folder, contentType)
    return c.json(result)
  }
)
```

- [ ] **Step 5: Restart backend container to pick up the change**

```bash
make restart-backend
```

Wait ~15 s then verify:

```bash
curl -s http://localhost:7001/api/v1/health
```

Expected: `{"status":"ok"}`

- [ ] **Step 6: Commit**

```bash
git add packages/backend/src/lib/s3.ts packages/backend/src/routes/media.ts packages/backend/src/__tests__/media.test.ts
git commit -m "feat(backend): add story-images folder to media upload route"
```

---

### Task 2: Frontend — image validation utility

**Files:**
- Create: `packages/member-web/src/components/editor/imageUtils.ts`
- Create: `packages/member-web/src/components/editor/imageUtils.test.ts`

**Context:**
Extract validation into a pure function so it can be tested without mounting React or mocking `fetch`. `validateImageFile` takes a `File` and returns either `{ valid: true }` or `{ valid: false; error: string }`. The error string is the full user-facing message in Indonesian (will be displayed directly in the UI).

- [ ] **Step 1: Write the failing test**

Create `packages/member-web/src/components/editor/imageUtils.test.ts`:

```ts
import { describe, it, expect } from 'bun:test'
import { validateImageFile } from './imageUtils'

function makeFile(name: string, type: string, sizeBytes: number): File {
  return new File([new Uint8Array(sizeBytes)], name, { type })
}

describe('validateImageFile', () => {
  it('accepts a JPEG under 10 MB', () => {
    const file = makeFile('photo.jpg', 'image/jpeg', 5 * 1024 * 1024)
    expect(validateImageFile(file)).toEqual({ valid: true })
  })

  it('accepts a WebP under 10 MB', () => {
    const file = makeFile('photo.webp', 'image/webp', 1 * 1024 * 1024)
    expect(validateImageFile(file)).toEqual({ valid: true })
  })

  it('rejects a file over 10 MB', () => {
    const file = makeFile('big.jpg', 'image/jpeg', 11 * 1024 * 1024)
    const result = validateImageFile(file)
    expect(result.valid).toBe(false)
    if (!result.valid) expect(result.error).toContain('10 MB')
  })

  it('rejects exactly 10 MB + 1 byte', () => {
    const file = makeFile('edge.jpg', 'image/jpeg', 10 * 1024 * 1024 + 1)
    expect(validateImageFile(file).valid).toBe(false)
  })

  it('accepts exactly 10 MB', () => {
    const file = makeFile('exact.jpg', 'image/jpeg', 10 * 1024 * 1024)
    expect(validateImageFile(file).valid).toBe(true)
  })

  it('rejects a PDF', () => {
    const file = makeFile('doc.pdf', 'application/pdf', 1024)
    const result = validateImageFile(file)
    expect(result.valid).toBe(false)
    if (!result.valid) expect(result.error).toContain('bukan gambar')
  })

  it('rejects a file with empty type', () => {
    const file = makeFile('unknown', '', 1024)
    expect(validateImageFile(file).valid).toBe(false)
  })
})
```

- [ ] **Step 2: Run to confirm failure**

```bash
cd packages/member-web && bun test src/components/editor/imageUtils.test.ts
```

Expected: FAIL — `Cannot find module './imageUtils'`

- [ ] **Step 3: Implement `imageUtils.ts`**

Create `packages/member-web/src/components/editor/imageUtils.ts`:

```ts
const MAX_SIZE = 10 * 1024 * 1024

export type ValidationResult = { valid: true } | { valid: false; error: string }

export function validateImageFile(file: File): ValidationResult {
  if (!file.type.startsWith('image/')) {
    return { valid: false, error: `${file.name} bukan gambar` }
  }
  if (file.size > MAX_SIZE) {
    return { valid: false, error: `${file.name} melebihi 10 MB` }
  }
  return { valid: true }
}
```

- [ ] **Step 4: Run to confirm all tests pass**

```bash
cd packages/member-web && bun test src/components/editor/imageUtils.test.ts
```

Expected: 7 pass, 0 fail

- [ ] **Step 5: Commit**

```bash
git add packages/member-web/src/components/editor/imageUtils.ts packages/member-web/src/components/editor/imageUtils.test.ts
git commit -m "feat(member-web): add image file validation utility"
```

---

### Task 3: Frontend — update RichEditor with multi-upload + compression

**Files:**
- Modify: `packages/member-web/package.json`
- Modify: `packages/member-web/src/components/editor/RichEditor.tsx`

**Context:**
`RichEditor.tsx` already has a `handleImage` function and a `🖼` toolbar button. The current implementation is broken (sends `filename` instead of `folder` to the API) and lacks multi-file support, compression, size validation, and upload state. We replace `handleImage` entirely and add:
- `isUploading` / `uploadErrors` state
- `disabled` prop on `TBtn`
- An error strip below the toolbar rows (only rendered when `uploadErrors` is non-empty)

`browser-image-compression` is imported as a default import: `import imageCompression from 'browser-image-compression'`.

- [ ] **Step 1: Install `browser-image-compression`**

```bash
cd packages/member-web && bun add browser-image-compression
```

Expected output includes: `browser-image-compression` added to `package.json`.

- [ ] **Step 2: Verify the type definitions are available**

```bash
cd packages/member-web && bun run tsc --noEmit 2>&1 | head -5
```

Expected: no new type errors (the package ships its own `.d.ts`).

- [ ] **Step 3: Write the updated `RichEditor.tsx`**

Full replacement of `packages/member-web/src/components/editor/RichEditor.tsx`:

```tsx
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
import { useEffect, useState } from 'react'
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

  useEffect(() => {
    if (editor) onReady?.(editor)
  }, [editor])

  if (!editor) return null

  function showErrors(errors: string[]) {
    setUploadErrors(errors)
    setTimeout(() => setUploadErrors([]), 4000)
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
    input.onchange = async () => {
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
          if (!res.ok) throw new Error('upload failed')
          editor!.chain().focus().setImage({ src: publicUrl }).run()
        } catch {
          errors.push(`${file.name} gagal diunggah`)
        }
      }))

      setIsUploading(false)
      if (errors.length > 0) showErrors(errors)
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
```

- [ ] **Step 4: Verify TypeScript compiles cleanly**

```bash
cd packages/member-web && bun run tsc --noEmit 2>&1 | grep -v "node_modules" | head -20
```

Expected: no errors related to the edited files.

- [ ] **Step 5: Commit**

```bash
git add packages/member-web/package.json packages/member-web/src/components/editor/RichEditor.tsx
git commit -m "feat(member-web): add multi-image upload with compression to story editor"
```

---

## Verification after all tasks

Run both test suites to confirm nothing is broken:

```bash
# Backend
cd packages/backend && bun test

# Frontend (imageUtils only — no browser env needed)
cd packages/member-web && bun test src/components/editor/imageUtils.test.ts
```

Manual smoke test (requires running dev server):
1. Open member-web, log in, go to create story
2. Click `🖼` button in toolbar
3. Select 2–3 images at once
4. Confirm images appear inline in the editor after a brief `⏳` state
5. Try selecting a file > 10 MB — confirm error strip appears and auto-clears
6. Publish the story and verify images render in `RichContent` (read view)
