# Rich Text Editor Implementation Design

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the plain textarea on the member-web write page with a full-featured Tiptap-based rich text editor, offering a Wattpad-like writing experience with dual toolbar, custom drop cap, and updated story rendering.

**Architecture:** Prisma `Story.content` changes from `String @db.Text` to `Json`; backend story routes accept/return JSON and calculate `readMinutes` from extracted plain text; member-web gains a `RichEditor` component (fixed top toolbar + bubble toolbar) and a `RichContent` component for rendering stories.

**Tech Stack:** Tiptap v2 (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-underline`, `@tiptap/extension-image`, `@tiptap/extension-text-align`, `@tiptap/extension-link`, `@tiptap/extension-character-count`, `@tiptap/extension-placeholder`, `@tiptap/html`), PostgreSQL JSON type, Prisma migration.

---

## Files

### Backend
- Modify: `packages/backend/prisma/schema.prisma` — `content String @db.Text` → `content Json` on Story model
- New: `packages/backend/src/lib/story-content.ts` — `extractText(node)` and `calcReadMinutes(doc)` utilities
- Modify: `packages/backend/src/routes/stories.ts` — accept JSON content body, use `calcReadMinutes`, return content as JSON

### Member-web
- Modify: `packages/member-web/package.json` — add Tiptap dependencies
- New: `packages/member-web/src/components/editor/DropCap.ts` — custom Tiptap Paragraph extension with `dropcap` attribute
- New: `packages/member-web/src/components/editor/RichEditor.tsx` — editor with fixed top toolbar + bubble menu + status bar
- New: `packages/member-web/src/components/editor/RichContent.tsx` — renders Tiptap JSON as styled HTML via `generateHTML`
- Modify: `packages/member-web/src/app/write/page.tsx` — replace textarea with RichEditor
- Modify: `packages/member-web/src/app/stories/[id]/StoryPageClient.tsx` — replace plain text render with RichContent

---

## Editor Toolbars

### Fixed Top Toolbar
Always visible above the editor. Controls block-level structure.

| Control | Tiptap Extension | Purpose |
|---|---|---|
| Block type selector: Normal / H1 / H2 / H3 | Heading (StarterKit) | Chapter title, section, sub-section |
| Blockquote | Blockquote (StarterKit) | Letters, diary entries, quoted passages |
| Scene Break (⁂) | HorizontalRule (StarterKit) | End-of-scene separator — critical for fiction |
| Bullet List | BulletList (StarterKit) | Author notes, lists |
| Ordered List | OrderedList (StarterKit) | Numbered sequences |
| Align Left / Center | TextAlign | Left for prose, center for poetry/epigraphs |
| Drop Cap toggle | DropCap (custom) | Decorative large first letter for chapter openers |
| Image | Image | Insert illustration or chapter art (calls existing `/media/upload-url` endpoint, uploads to R2, inserts public URL) |

### Bubble Toolbar
Appears floating above selected text. Inline formatting only.

| Control | Tiptap Extension |
|---|---|
| Bold | Bold (StarterKit) |
| Italic | Italic (StarterKit) |
| Underline | Underline |
| Strikethrough | Strike (StarterKit) |
| Link | Link |

### Bottom Status Bar
- Word count: "1.234 kata" (from CharacterCount extension)
- Character count displayed alongside word count

---

## Custom DropCap Extension

Extends Tiptap's built-in `Paragraph` node with a `dropcap: boolean` attribute. When true, renders as `<p class="drop-cap">`.

```typescript
// packages/member-web/src/components/editor/DropCap.ts
import { Paragraph } from '@tiptap/extension-paragraph'

export const DropCap = Paragraph.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      dropcap: {
        default: false,
        parseHTML: el => el.classList.contains('drop-cap'),
        renderHTML: attrs => attrs.dropcap ? { class: 'drop-cap' } : {},
      },
    }
  },
})
```

CSS (in `globals.css`):
```css
.ProseMirror p.drop-cap::first-letter,
.rich-content p.drop-cap::first-letter {
  font-size: 3.5em;
  float: left;
  font-family: var(--font-display);
  line-height: 0.85;
  margin: 0.05em 0.1em 0 0;
  color: var(--brick);
}
```

The same CSS class applies in both editor and story rendering, ensuring the drop cap looks identical while writing and reading.

---

## Content Storage Format

`Story.content` changes from `String @db.Text` to `Json` in PostgreSQL. Prisma migration required. Example document:

```json
{
  "type": "doc",
  "content": [
    {
      "type": "paragraph",
      "attrs": { "textAlign": "left", "dropcap": true },
      "content": [{ "type": "text", "text": "Di tepi sungai Wiso..." }]
    },
    { "type": "horizontalRule" },
    {
      "type": "heading",
      "attrs": { "level": 2 },
      "content": [{ "type": "text", "text": "Bab Dua" }]
    }
  ]
}
```

The JSON is stored natively in PostgreSQL's `json` column — no stringly-typed JSON strings.

---

## `readMinutes` Calculation

Backend `calcReadMinutes` recursively extracts all text nodes from the Tiptap JSON tree:

```typescript
// packages/backend/src/lib/story-content.ts
function extractText(node: any): string {
  if (node.type === 'text') return node.text ?? ''
  return (node.content ?? []).map(extractText).join(' ')
}

export function calcReadMinutes(doc: any): number {
  const words = extractText(doc).trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}
```

Called in story create/update routes. Replaces any prior `content.length`-based estimation.

---

## Story Rendering (`RichContent`)

Uses `generateHTML` from `@tiptap/html` with the same extension set as the editor to produce safe, controlled HTML from the Tiptap JSON document. Rendered via `dangerouslySetInnerHTML` inside a `.rich-content` wrapper div.

```typescript
// packages/member-web/src/components/editor/RichContent.tsx
import { generateHTML } from '@tiptap/html'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import { DropCap } from './DropCap'

export function RichContent({ content }: { content: unknown }) {
  const html = generateHTML(content as any, [
    StarterKit, Underline, TextAlign.configure({ types: ['heading', 'paragraph'] }),
    Link, Image, DropCap,
  ])
  return (
    <div
      className="rich-content"
      dangerouslySetInnerHTML={{ __html: html }}
      style={{ fontFamily: 'var(--font-body)', fontSize: 16, lineHeight: 1.55, color: 'var(--ink-soft)' }}
    />
  )
}
```

The existing hardcoded drop cap in `StoryPageClient.tsx` (lines 69–73) is removed. Drop cap is now driven by the `dropcap` attribute in the JSON content and the `.rich-content p.drop-cap::first-letter` CSS rule.

`.rich-content` typography styles (headings, blockquotes, hr scene breaks, lists, links) are defined in `globals.css`.

---

## Highlight Compatibility

The `Highlight` model (`startOffset`, `endOffset`, `text`) uses DOM character offsets from `window.getSelection()` relative to the `#story-content` div. This mechanism is independent of content format — it operates on the rendered DOM regardless of whether the source was JSON or plain text. **No changes to the Highlight model, HighlightPopover, or CommentThread are needed.**

---

## Backend Route Changes (stories.ts)

**POST /stories** and **PUT /stories/:id:**
- Accept `content` as a JSON object (Tiptap document) in request body
- Call `calcReadMinutes(content)` to set/update `readMinutes`
- Store `content` directly (Prisma `Json` field)

**GET /stories and GET /stories/:id:**
- Return `content` as-is (Prisma returns it as a parsed object from the `Json` column)
- No serialization/deserialization needed

**Note:** The write page submit button sends `editor.getJSON()` as the `content` field in the request body. No auto-save is in scope for this feature.
