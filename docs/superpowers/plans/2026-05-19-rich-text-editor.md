# Rich Text Editor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the plain textarea on the member-web write page with a Tiptap-based rich text editor featuring a fixed block toolbar, bubble inline toolbar, custom drop cap, and update story rendering throughout the platform.

**Architecture:** `Story.content` changes from `String @db.Text` to `Json` in Prisma (migration required); a `story-content.ts` utility extracts plain text from Tiptap JSON for `readMinutes` and highlight comparison; member-web gains `DropCap`, `RichEditor`, and `RichContent` components; admin-web gains `RichContent` for story review.

**Tech Stack:** Tiptap v2 (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-underline`, `@tiptap/extension-image`, `@tiptap/extension-text-align`, `@tiptap/extension-link`, `@tiptap/extension-character-count`, `@tiptap/extension-placeholder`, `@tiptap/extension-paragraph`, `@tiptap/html`), Bun test runner, Prisma JSON migration.

---

## File Map

**New files:**
- `packages/backend/src/lib/story-content.ts`
- `packages/backend/src/lib/story-content.test.ts`
- `packages/member-web/src/components/editor/DropCap.ts`
- `packages/member-web/src/components/editor/RichEditor.tsx`
- `packages/member-web/src/components/editor/RichContent.tsx`
- `packages/admin-web/src/components/editor/DropCap.ts`
- `packages/admin-web/src/components/editor/RichContent.tsx`

**Modified files:**
- `packages/backend/prisma/schema.prisma` — `content String @db.Text` → `content Json`
- `packages/backend/src/lib/highlights.ts` — accept JSON docs, use extractText
- `packages/backend/src/routes/stories.ts` — Zod content schema, calcReadMinutes
- `packages/member-web/package.json` — add Tiptap deps
- `packages/member-web/src/app/globals.css` — font vars, placeholder, drop cap, rich-content
- `packages/member-web/src/lib/queries/stories.ts` — `content: string` → `Record<string, unknown>`
- `packages/member-web/src/app/stories/[id]/StoryPageClient.tsx` — replace plain render with RichContent
- `packages/member-web/src/app/write/page.tsx` — replace textarea with RichEditor
- `packages/admin-web/package.json` — add @tiptap/html + extensions
- `packages/admin-web/src/app/globals.css` — rich-content styles
- `packages/admin-web/src/lib/queries/stories.ts` — `content: string` → `Record<string, unknown>`
- `packages/admin-web/src/app/stories/[id]/StoryReviewClient.tsx` — replace `{story.content}` with RichContent

---

### Task 1: Backend — story-content utility

**Files:**
- Create: `packages/backend/src/lib/story-content.ts`
- Create: `packages/backend/src/lib/story-content.test.ts`

- [ ] **Step 1: Write failing tests**

Create `packages/backend/src/lib/story-content.test.ts`:

```typescript
import { test, expect } from 'bun:test'
import { extractText, calcReadMinutes } from './story-content'

const para = (text: string) => ({
  type: 'paragraph',
  content: [{ type: 'text', text }],
})

test('extractText: single paragraph', () => {
  const doc = { type: 'doc', content: [para('Hello world')] }
  expect(extractText(doc).trim()).toBe('Hello world')
})

test('extractText: multiple paragraphs', () => {
  const doc = { type: 'doc', content: [para('First'), para('Second')] }
  const text = extractText(doc)
  expect(text).toContain('First')
  expect(text).toContain('Second')
})

test('extractText: horizontalRule produces no text', () => {
  const doc = { type: 'doc', content: [{ type: 'horizontalRule' }] }
  expect(extractText(doc).trim()).toBe('')
})

test('extractText: text node with marks', () => {
  const doc = {
    type: 'doc',
    content: [{
      type: 'paragraph',
      content: [{ type: 'text', text: 'bold', marks: [{ type: 'bold' }] }],
    }],
  }
  expect(extractText(doc).trim()).toBe('bold')
})

test('calcReadMinutes: minimum 1 for short content', () => {
  const doc = { type: 'doc', content: [para('Short')] }
  expect(calcReadMinutes(doc)).toBe(1)
})

test('calcReadMinutes: 200 words = 1 minute', () => {
  const doc = { type: 'doc', content: [para(Array(200).fill('kata').join(' '))] }
  expect(calcReadMinutes(doc)).toBe(1)
})

test('calcReadMinutes: 400 words = 2 minutes', () => {
  const doc = { type: 'doc', content: [para(Array(400).fill('kata').join(' '))] }
  expect(calcReadMinutes(doc)).toBe(2)
})
```

- [ ] **Step 2: Run — expect FAIL**

```bash
cd packages/backend && bun test src/lib/story-content.test.ts
```

Expected: FAIL — `Cannot find module './story-content'`

- [ ] **Step 3: Implement**

Create `packages/backend/src/lib/story-content.ts`:

```typescript
export function extractText(node: any): string {
  if (node.type === 'text') return node.text ?? ''
  return (node.content ?? []).map(extractText).join(' ')
}

export function calcReadMinutes(doc: any): number {
  const words = extractText(doc).trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}
```

- [ ] **Step 4: Run — expect PASS**

```bash
cd packages/backend && bun test src/lib/story-content.test.ts
```

Expected: 7 tests pass

- [ ] **Step 5: Commit**

```bash
git add packages/backend/src/lib/story-content.ts packages/backend/src/lib/story-content.test.ts
git commit -m "feat(backend): story-content utility for Tiptap JSON text extraction"
```

---

### Task 2: Backend — Prisma schema + migration

**Files:**
- Modify: `packages/backend/prisma/schema.prisma`

- [ ] **Step 1: Update schema**

In `packages/backend/prisma/schema.prisma`, replace line 147:

**Before:**
```prisma
  content     String      @db.Text
```

**After:**
```prisma
  content     Json
```

- [ ] **Step 2: Run migration**

Docker must be running (`make dev` or `docker compose -f docker-compose.dev.yml up -d`).

```bash
cd packages/backend && bunx prisma migrate dev --name story-content-json
```

Expected output includes: `✔ Generated Prisma Client`

- [ ] **Step 3: Commit**

```bash
git add packages/backend/prisma/schema.prisma packages/backend/prisma/migrations/
git commit -m "feat(backend): migrate Story.content from Text to Json"
```

---

### Task 3: Backend — update routes

**Files:**
- Modify: `packages/backend/src/lib/highlights.ts`
- Modify: `packages/backend/src/routes/stories.ts`

- [ ] **Step 1: Replace highlights.ts**

Replace the entire `packages/backend/src/lib/highlights.ts`:

```typescript
import { prisma } from './prisma'
import { extractText } from './story-content'

export async function markEditedHighlights(
  storyId: string,
  oldDoc: any,
  newDoc: any,
): Promise<void> {
  const highlights = await prisma.highlight.findMany({
    where: { storyId, isEdited: false },
    select: { id: true, startOffset: true, endOffset: true },
  })

  const oldText = extractText(oldDoc)
  const newText = extractText(newDoc)

  const toMark: string[] = []
  for (const h of highlights) {
    if (oldText.slice(h.startOffset, h.endOffset) !== newText.slice(h.startOffset, h.endOffset)) {
      toMark.push(h.id)
    }
  }

  if (toMark.length > 0) {
    await prisma.highlight.updateMany({
      where: { id: { in: toMark } },
      data:  { isEdited: true },
    })
  }
}
```

- [ ] **Step 2: Replace stories.ts**

Replace the entire `packages/backend/src/routes/stories.ts`:

```typescript
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }                     from '../lib/prisma'
import { requireAuth, requireActive } from '../middleware/auth'
import { markEditedHighlights }       from '../lib/highlights'
import { calcReadMinutes }            from '../lib/story-content'

const tiptapDoc = z.object({
  type:    z.string(),
  content: z.array(z.any()).optional(),
})

export const storyRoutes = new Hono()

storyRoutes.get('/', async (c) => {
  const { cursor, limit = '20', type } = c.req.query()
  const take = Math.min(parseInt(limit), 50)
  const stories = await prisma.story.findMany({
    where: {
      status: 'PUBLISHED',
      ...(type && { type: type as any }),
      ...(cursor && { publishedAt: { lt: new Date(cursor) } }),
    },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true, kecamatan: true } },
      _count:  { select: { reactions: true, comments: true, highlights: true } },
    },
    orderBy: { publishedAt: 'desc' },
    take,
  })
  const nextCursor = stories.length === take
    ? stories[stories.length - 1].publishedAt?.toISOString() ?? null
    : null
  return c.json({ stories, nextCursor })
})

storyRoutes.post(
  '/',
  requireAuth,
  requireActive,
  zValidator('json', z.object({
    title:   z.string().min(1).max(200),
    content: tiptapDoc,
    type:    z.enum(['CERPEN', 'PUISI', 'ESAI', 'LAINNYA']).default('CERPEN'),
  })),
  async (c) => {
    const { title, content, type } = c.req.valid('json')
    const story = await prisma.story.create({
      data: { title, content, type, readMinutes: calcReadMinutes(content), authorId: c.get('userId') },
    })
    return c.json(story, 201)
  }
)

storyRoutes.get('/:id', async (c) => {
  const story = await prisma.story.findUnique({
    where:   { id: c.req.param('id') },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true, kecamatan: true } },
      _count:  { select: { reactions: true, comments: true, highlights: true } },
    },
  })
  if (!story || story.status === 'HIDDEN') return c.notFound()
  return c.json(story)
})

storyRoutes.patch(
  '/:id',
  requireAuth,
  requireActive,
  zValidator('json', z.object({
    title:   z.string().min(1).max(200).optional(),
    content: tiptapDoc.optional(),
    type:    z.enum(['CERPEN', 'PUISI', 'ESAI', 'LAINNYA']).optional(),
  })),
  async (c) => {
    const storyId = c.req.param('id')
    const story = await prisma.story.findUnique({ where: { id: storyId } })
    if (!story) return c.notFound()
    if (story.authorId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)

    const body = c.req.valid('json')

    if (body.content && JSON.stringify(body.content) !== JSON.stringify(story.content)) {
      await markEditedHighlights(storyId, story.content, body.content)
    }

    const docForCalc = (body.content ?? story.content) as any
    const updated = await prisma.story.update({
      where: { id: storyId },
      data: {
        ...(body.title   !== undefined && { title:   body.title }),
        ...(body.content !== undefined && { content: body.content }),
        ...(body.type    !== undefined && { type:    body.type }),
        readMinutes: calcReadMinutes(docForCalc),
      },
    })
    return c.json(updated)
  }
)

storyRoutes.delete('/:id', requireAuth, requireActive, async (c) => {
  const story = await prisma.story.findUnique({ where: { id: c.req.param('id') } })
  if (!story) return c.notFound()
  if (story.authorId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)
  await prisma.story.delete({ where: { id: story.id } })
  return c.json({ ok: true })
})

storyRoutes.post('/:id/publish', requireAuth, requireActive, async (c) => {
  const story = await prisma.story.findUnique({ where: { id: c.req.param('id') } })
  if (!story) return c.notFound()
  if (story.authorId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)
  const updated = await prisma.story.update({
    where: { id: story.id },
    data:  { status: 'PUBLISHED', publishedAt: new Date() },
  })
  return c.json(updated)
})

storyRoutes.post('/:id/read', requireAuth, async (c) => {
  const userId  = c.get('userId')
  const storyId = c.req.param('id')
  const story = await prisma.story.findUnique({ where: { id: storyId }, select: { authorId: true } })
  if (!story) return c.notFound()
  if (story.authorId !== userId) {
    await prisma.storyRead.upsert({
      where:  { userId_storyId: { userId, storyId } },
      create: { userId, storyId },
      update: { readAt: new Date() },
    })
  }
  return c.json({ ok: true })
})

storyRoutes.post('/:id/react', requireAuth, requireActive, async (c) => {
  const userId  = c.get('userId')
  const storyId = c.req.param('id')
  const story = await prisma.story.findUnique({ where: { id: storyId }, select: { authorId: true } })
  if (!story) return c.notFound()
  const existing = await prisma.storyReaction.findUnique({ where: { userId_storyId: { userId, storyId } } })
  if (existing) {
    await prisma.storyReaction.delete({ where: { userId_storyId: { userId, storyId } } })
    return c.json({ reacted: false })
  }
  await prisma.storyReaction.create({ data: { userId, storyId } })
  if (story.authorId !== userId) {
    await prisma.notification.create({
      data: { userId: story.authorId, actorId: userId, type: 'REACTION', storyId },
    })
  }
  return c.json({ reacted: true })
})

storyRoutes.post(
  '/:id/report',
  requireAuth,
  zValidator('json', z.object({ reason: z.string().min(1).max(500) })),
  async (c) => {
    const report = await prisma.report.create({
      data: {
        reporterId: c.get('userId'),
        targetType: 'STORY',
        targetId:   c.req.param('id'),
        reason:     c.req.valid('json').reason,
      },
    })
    return c.json(report, 201)
  }
)
```

- [ ] **Step 3: Commit**

```bash
git add packages/backend/src/lib/highlights.ts packages/backend/src/routes/stories.ts
git commit -m "feat(backend): update story routes and highlights for Tiptap JSON content"
```

---

### Task 4: Member-web — install packages + CSS

**Files:**
- Modify: `packages/member-web/package.json`
- Modify: `packages/member-web/src/app/globals.css`

- [ ] **Step 1: Add Tiptap to package.json**

In `packages/member-web/package.json`, add to `"dependencies"`:

```json
"@tiptap/react": "^2",
"@tiptap/starter-kit": "^2",
"@tiptap/extension-paragraph": "^2",
"@tiptap/extension-underline": "^2",
"@tiptap/extension-image": "^2",
"@tiptap/extension-text-align": "^2",
"@tiptap/extension-link": "^2",
"@tiptap/extension-character-count": "^2",
"@tiptap/extension-placeholder": "^2",
"@tiptap/html": "^2"
```

- [ ] **Step 2: Install**

```bash
cd packages/member-web && bun install
```

Expected: packages installed, no errors.

- [ ] **Step 3: Update globals.css**

Append to `packages/member-web/src/app/globals.css`:

```css
/* Font CSS variables (used by editor components) */
:root {
  --font-display: 'Playfair Display', Georgia, serif;
  --font-body:    'Lora', Georgia, serif;
  --font-meta:    'JetBrains Mono', monospace;
}

/* Tiptap editor */
.ProseMirror { outline: none; }

.ProseMirror p.is-editor-empty:first-child::before {
  content: attr(data-placeholder);
  float: left;
  color: var(--ink-mute);
  pointer-events: none;
  height: 0;
  font-style: italic;
}

/* Drop cap — editor and story reader */
.ProseMirror p.drop-cap::first-letter,
.rich-content p.drop-cap::first-letter {
  font-size: 3.5em;
  float: left;
  font-family: var(--font-display);
  line-height: 0.85;
  margin: 0.05em 0.1em 0 0;
  color: var(--brick);
}

/* Rich content typography */
.rich-content p { margin: 0 0 14px; font-size: 16px; line-height: 1.55; color: var(--ink-soft); text-align: justify; }
.rich-content h1 { font-family: var(--font-display); font-size: 26px; font-weight: 700; margin: 28px 0 10px; color: var(--ink); line-height: 1.2; }
.rich-content h2 { font-family: var(--font-display); font-size: 21px; font-weight: 700; margin: 22px 0 8px; color: var(--ink); line-height: 1.2; }
.rich-content h3 { font-family: var(--font-display); font-size: 17px; font-weight: 700; margin: 18px 0 6px; color: var(--ink); }
.rich-content blockquote { border-left: 3px solid var(--brick); margin: 16px 0; padding: 6px 16px; font-style: italic; color: var(--ink-soft); }
.rich-content hr { border: none; text-align: center; margin: 28px 0; color: var(--ink-mute); }
.rich-content hr::after { content: '⁂'; font-family: var(--font-display); font-size: 18px; }
.rich-content ul, .rich-content ol { padding-left: 22px; margin: 0 0 14px; }
.rich-content li { margin-bottom: 6px; font-size: 16px; line-height: 1.55; color: var(--ink-soft); }
.rich-content a { color: var(--brick); text-decoration: underline; }
.rich-content img { max-width: 100%; height: auto; margin: 16px 0; }
```

- [ ] **Step 4: Commit**

```bash
git add packages/member-web/package.json packages/member-web/bun.lock packages/member-web/src/app/globals.css
git commit -m "feat(member-web): install Tiptap packages and add editor/rich-content CSS"
```

---

### Task 5: Member-web — DropCap + RichContent + query types

**Files:**
- Create: `packages/member-web/src/components/editor/DropCap.ts`
- Create: `packages/member-web/src/components/editor/RichContent.tsx`
- Modify: `packages/member-web/src/lib/queries/stories.ts`
- Modify: `packages/member-web/src/app/stories/[id]/StoryPageClient.tsx`

- [ ] **Step 1: Create editor directory and DropCap extension**

```bash
mkdir -p packages/member-web/src/components/editor
```

Create `packages/member-web/src/components/editor/DropCap.ts`:

```typescript
import { Paragraph } from '@tiptap/extension-paragraph'

export const DropCap = Paragraph.extend({
  name: 'paragraph',

  addAttributes() {
    return {
      ...this.parent?.(),
      dropcap: {
        default: false,
        parseHTML: (el) => el.classList.contains('drop-cap'),
        renderHTML: (attrs) => (attrs.dropcap ? { class: 'drop-cap' } : {}),
      },
    }
  },
})
```

**Why `name: 'paragraph'`:** Keeping the same name causes this extension to replace StarterKit's built-in Paragraph. All usages of StarterKit must then pass `{ paragraph: false }` to avoid registering two extensions with the same name.

- [ ] **Step 2: Create RichContent.tsx**

Create `packages/member-web/src/components/editor/RichContent.tsx`:

```typescript
import { generateHTML } from '@tiptap/html'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import { DropCap } from './DropCap'

const extensions = [
  StarterKit.configure({ paragraph: false }),
  Underline,
  TextAlign.configure({ types: ['heading', 'paragraph'] }),
  Link.configure({ openOnClick: true }),
  Image,
  DropCap,
]

export function RichContent({ content }: { content: unknown }) {
  const html = generateHTML(content as any, extensions)
  return <div className="rich-content" dangerouslySetInnerHTML={{ __html: html }} />
}
```

- [ ] **Step 3: Update Story type in queries/stories.ts**

In `packages/member-web/src/lib/queries/stories.ts`:

**Before (line 5):**
```typescript
export type Story = {
  id: string; title: string; content: string; type: string; status: string
```

**After:**
```typescript
export type Story = {
  id: string; title: string; content: Record<string, unknown>; type: string; status: string
```

**Before (line 54):**
```typescript
    mutationFn: (body: { title: string; content: string; type: string }) =>
```

**After:**
```typescript
    mutationFn: (body: { title: string; content: Record<string, unknown>; type: string }) =>
```

- [ ] **Step 4: Update StoryPageClient.tsx**

In `packages/member-web/src/app/stories/[id]/StoryPageClient.tsx`:

Add import after existing imports:
```typescript
import { RichContent } from '../../../components/editor/RichContent'
```

Replace lines 66–78 (the story content div and its paragraph map):

**Before:**
```tsx
      <div id="story-content" style={{ padding: '14px 22px 0', fontFamily: 'var(--font-body)', userSelect: 'text', position: 'relative' }}>
        {story.content.split('\n\n').map((para, i) => (
          <p key={i} style={{ margin: '0 0 14px', fontSize: 16, lineHeight: 1.55, color: 'var(--ink-soft)', textAlign: 'justify' }}>
            {i === 0 && (
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 56, lineHeight: 0.85, float: 'left', padding: '6px 8px 0 0', color: 'var(--brick)' }}>
                {para[0]}
              </span>
            )}
            {i === 0 ? para.slice(1) : para}
          </p>
        ))}
        <HighlightPopover onHighlight={handleHighlight} onComment={handleCommentOpen} />
      </div>
```

**After:**
```tsx
      <div id="story-content" style={{ padding: '14px 22px 0', userSelect: 'text', position: 'relative' }}>
        <RichContent content={story.content} />
        <HighlightPopover onHighlight={handleHighlight} onComment={handleCommentOpen} />
      </div>
```

- [ ] **Step 5: TypeScript check**

```bash
cd packages/member-web && npx tsc --noEmit 2>&1 | head -20
```

Expected: no errors

- [ ] **Step 6: Commit**

```bash
git add packages/member-web/src/components/editor/DropCap.ts
git add packages/member-web/src/components/editor/RichContent.tsx
git add packages/member-web/src/lib/queries/stories.ts
git add "packages/member-web/src/app/stories/[id]/StoryPageClient.tsx"
git commit -m "feat(member-web): DropCap extension, RichContent component, update story rendering"
```

---

### Task 6: Member-web — RichEditor component

**Files:**
- Create: `packages/member-web/src/components/editor/RichEditor.tsx`

**Context:** Three parts: (1) sticky fixed top toolbar for block-level formatting, (2) BubbleMenu for inline formatting on text selection, (3) bottom status bar with word/character count. `onMouseDown` + `e.preventDefault()` is used on all toolbar buttons to prevent editor losing focus. Image upload opens a hidden file input, uploads to R2 via the existing `/media/upload-url` endpoint, then inserts the public URL via `editor.setImage`.

- [ ] **Step 1: Create RichEditor.tsx**

Create `packages/member-web/src/components/editor/RichEditor.tsx`:

```typescript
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
        await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } })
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
```

- [ ] **Step 2: Commit**

```bash
git add packages/member-web/src/components/editor/RichEditor.tsx
git commit -m "feat(member-web): RichEditor with fixed toolbar, bubble menu, and word count"
```

---

### Task 7: Member-web — update write page

**Files:**
- Modify: `packages/member-web/src/app/write/page.tsx`

- [ ] **Step 1: Replace write page**

Replace the entire `packages/member-web/src/app/write/page.tsx`:

```typescript
'use client'
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCreateStory, usePublishStory } from '../../lib/queries/stories'
import { Rule } from '../../components/ui/Rule'
import { RichEditor } from '../../components/editor/RichEditor'
import type { Editor } from '@tiptap/react'

export const dynamic = 'force-static'

export default function WritePage() {
  const router  = useRouter()
  const create  = useCreateStory()
  const publish = usePublishStory()
  const [title,   setTitle]   = useState('')
  const [type,    setType]    = useState('CERPEN')
  const [isEmpty, setIsEmpty] = useState(true)
  const editorRef = useRef<Editor | null>(null)

  function handleReady(editor: Editor)  { editorRef.current = editor }
  function handleUpdate(editor: Editor) { setIsEmpty(editor.isEmpty) }

  async function handlePublish() {
    if (!editorRef.current) return
    const content = editorRef.current.getJSON()
    const story = await create.mutateAsync({ title, content, type })
    await publish.mutateAsync(story.id)
    router.push(`/stories/${story.id}`)
  }

  async function handleDraft() {
    if (!editorRef.current) return
    const content = editorRef.current.getJSON()
    await create.mutateAsync({ title, content, type })
    router.push('/me')
  }

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingTop: 56 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 18px 8px' }}>
        <button onClick={() => router.back()} className="smallcaps" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink)' }}>
          ← Batal
        </button>
        <span className="masthead" style={{ fontSize: 14 }}>Tulis</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={handleDraft} disabled={create.isPending} style={{ background: 'none', border: '0.5px solid var(--ink)', padding: '6px 12px', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink)' }}>
            Draf
          </button>
          <button onClick={handlePublish} disabled={!title || isEmpty || create.isPending} style={{ background: 'var(--brick)', border: 'none', padding: '6px 12px', color: 'var(--paper-3)', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer' }}>
            Terbitkan
          </button>
        </div>
      </div>
      <Rule thin style={{ margin: '0 18px' }} />

      <div style={{ padding: '22px 22px 0' }}>
        <select value={type} onChange={e => setType(e.target.value)} style={{ fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', background: 'transparent', border: '0.5px solid var(--ink-mute)', padding: '4px 8px', marginBottom: 16, color: 'var(--ink-mute)' }}>
          {['CERPEN', 'PUISI', 'ESAI', 'LAINNYA'].map(t => <option key={t}>{t}</option>)}
        </select>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Judul tulisanmu..."
          style={{ display: 'block', width: '100%', background: 'transparent', border: 'none', borderBottom: '1px solid var(--ink)', paddingBottom: 8, marginBottom: 22, fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--ink)', outline: 'none', boxSizing: 'border-box' }}
        />
        <RichEditor onReady={handleReady} onUpdate={handleUpdate} />
      </div>
    </div>
  )
}
```

- [ ] **Step 2: TypeScript check**

```bash
cd packages/member-web && npx tsc --noEmit 2>&1 | head -20
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add packages/member-web/src/app/write/page.tsx
git commit -m "feat(member-web): replace textarea with RichEditor on write page"
```

---

### Task 8: Admin-web — RichContent + story review

**Files:**
- Modify: `packages/admin-web/package.json`
- Create: `packages/admin-web/src/components/editor/DropCap.ts`
- Create: `packages/admin-web/src/components/editor/RichContent.tsx`
- Modify: `packages/admin-web/src/app/globals.css`
- Modify: `packages/admin-web/src/lib/queries/stories.ts`
- Modify: `packages/admin-web/src/app/stories/[id]/StoryReviewClient.tsx`

- [ ] **Step 1: Add packages to admin-web**

In `packages/admin-web/package.json`, add to `"dependencies"`:

```json
"@tiptap/html": "^2",
"@tiptap/starter-kit": "^2",
"@tiptap/extension-paragraph": "^2",
"@tiptap/extension-underline": "^2",
"@tiptap/extension-image": "^2",
"@tiptap/extension-text-align": "^2",
"@tiptap/extension-link": "^2"
```

- [ ] **Step 2: Install**

```bash
cd packages/admin-web && bun install
```

- [ ] **Step 3: Create editor components**

```bash
mkdir -p packages/admin-web/src/components/editor
```

Create `packages/admin-web/src/components/editor/DropCap.ts` (identical to member-web):

```typescript
import { Paragraph } from '@tiptap/extension-paragraph'

export const DropCap = Paragraph.extend({
  name: 'paragraph',

  addAttributes() {
    return {
      ...this.parent?.(),
      dropcap: {
        default: false,
        parseHTML: (el) => el.classList.contains('drop-cap'),
        renderHTML: (attrs) => (attrs.dropcap ? { class: 'drop-cap' } : {}),
      },
    }
  },
})
```

Create `packages/admin-web/src/components/editor/RichContent.tsx`:

```typescript
import { generateHTML } from '@tiptap/html'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import { DropCap } from './DropCap'

const extensions = [
  StarterKit.configure({ paragraph: false }),
  Underline,
  TextAlign.configure({ types: ['heading', 'paragraph'] }),
  Link.configure({ openOnClick: false }),
  Image,
  DropCap,
]

export function RichContent({ content }: { content: unknown }) {
  const html = generateHTML(content as any, extensions)
  return <div className="rich-content" dangerouslySetInnerHTML={{ __html: html }} />
}
```

- [ ] **Step 4: Add rich-content CSS to admin-web globals.css**

Append to `packages/admin-web/src/app/globals.css`:

```css
/* Drop cap */
.rich-content p.drop-cap::first-letter {
  font-size: 3.5em;
  float: left;
  font-family: var(--font-display);
  line-height: 0.85;
  margin: 0.05em 0.1em 0 0;
  color: var(--brick);
}

/* Rich content typography */
.rich-content p { margin: 0 0 14px; font-size: 16px; line-height: 1.8; color: var(--ink-soft); }
.rich-content h1 { font-family: var(--font-display); font-size: 26px; font-weight: 700; margin: 28px 0 10px; color: var(--ink); line-height: 1.2; }
.rich-content h2 { font-family: var(--font-display); font-size: 21px; font-weight: 700; margin: 22px 0 8px; color: var(--ink); }
.rich-content h3 { font-family: var(--font-display); font-size: 17px; font-weight: 700; margin: 18px 0 6px; color: var(--ink); }
.rich-content blockquote { border-left: 3px solid var(--brick); margin: 16px 0; padding: 6px 16px; font-style: italic; color: var(--ink-soft); }
.rich-content hr { border: none; text-align: center; margin: 28px 0; color: var(--ink-mute); }
.rich-content hr::after { content: '⁂'; font-family: var(--font-display); font-size: 18px; }
.rich-content ul, .rich-content ol { padding-left: 22px; margin: 0 0 14px; }
.rich-content li { margin-bottom: 6px; font-size: 16px; line-height: 1.8; color: var(--ink-soft); }
.rich-content a { color: var(--brick); text-decoration: underline; }
.rich-content img { max-width: 100%; height: auto; margin: 16px 0; }
```

- [ ] **Step 5: Update admin-web queries**

In `packages/admin-web/src/lib/queries/stories.ts`, line 26:

**Before:**
```typescript
  return useQuery<AdminStory & { content: string }>({
```

**After:**
```typescript
  return useQuery<AdminStory & { content: Record<string, unknown> }>({
```

- [ ] **Step 6: Update StoryReviewClient.tsx**

In `packages/admin-web/src/app/stories/[id]/StoryReviewClient.tsx`:

Add import after existing imports:
```typescript
import { RichContent } from '@/components/editor/RichContent'
```

Replace lines 59–64:

**Before:**
```tsx
        <div style={{
          fontFamily: 'var(--font-body)', fontSize: 16, lineHeight: 1.8,
          color: 'var(--ink-soft)', whiteSpace: 'pre-wrap',
        }}>
          {story.content}
        </div>
```

**After:**
```tsx
        <RichContent content={story.content} />
```

- [ ] **Step 7: TypeScript check**

```bash
cd packages/admin-web && npx tsc --noEmit 2>&1 | head -20
```

Expected: no errors

- [ ] **Step 8: Commit**

```bash
git add packages/admin-web/package.json packages/admin-web/bun.lock
git add packages/admin-web/src/components/editor/DropCap.ts
git add packages/admin-web/src/components/editor/RichContent.tsx
git add packages/admin-web/src/app/globals.css
git add packages/admin-web/src/lib/queries/stories.ts
git add "packages/admin-web/src/app/stories/[id]/StoryReviewClient.tsx"
git commit -m "feat(admin-web): RichContent component and update story review rendering"
```
