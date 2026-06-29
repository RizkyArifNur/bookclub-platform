# Delete Story Feature — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add author-only story deletion with inline confirmation to the story detail page, edit page, and "Cerita Saya" list on /me.

**Architecture:** Backend already exposes `DELETE /api/v1/stories/:id` (author-only, 403 for non-owners). Frontend needs one new TanStack Query mutation (`useDeleteStory`) and three UI surfaces updated to show an inline "Yakin hapus?" toggle before firing that mutation.

**Tech Stack:** Next.js 15, TanStack Query v5, Vitest + jsdom for tests, inline CSS (no CSS modules).

## Global Constraints

- All inline styles use CSS variables from the design system: `var(--paper)`, `var(--brick)`, `var(--ink)`, `var(--ink-mute)`, `var(--ink-soft)`, `var(--border)`, `var(--paper-3)`
- Font families: `var(--font-meta)`, `var(--font-display)`, `var(--font-body)`
- `className="smallcaps"` is the utility class for small-caps meta text
- API base URL is handled by `apiClient` in `src/lib/api.ts` — never construct full URLs manually
- Token key in localStorage is `pustaka_token`
- All text copy is Indonesian

---

## File Map

| File | Change |
|------|--------|
| `packages/member-web/src/lib/queries/stories.ts` | Add `useDeleteStory` export |
| `packages/member-web/src/__tests__/stories-delete.test.ts` | New — unit test for delete API call |
| `packages/member-web/src/app/stories/[id]/StoryPageClient.tsx` | Add delete button + inline confirm to header |
| `packages/member-web/src/app/stories/[id]/edit/EditStoryClient.tsx` | Add delete danger section below editor |
| `packages/member-web/src/app/me/page.tsx` | Add per-row delete button + inline confirm |

---

### Task 1: `useDeleteStory` mutation

**Files:**
- Modify: `packages/member-web/src/lib/queries/stories.ts`
- Create: `packages/member-web/src/__tests__/stories-delete.test.ts`

**Interfaces:**
- Produces: `useDeleteStory(): UseMutationResult<unknown, Error, string>` — `mutationFn` takes a story `id: string`

- [ ] **Step 1: Write the failing test**

Create `packages/member-web/src/__tests__/stories-delete.test.ts`:

```ts
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { apiClient } from '../lib/api'

describe('delete story API call', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
    localStorage.clear()
  })

  it('sends DELETE to /stories/:id with auth header', async () => {
    localStorage.setItem('pustaka_token', 'test-jwt')
    const mockFetch = vi.fn().mockResolvedValue(
      new Response('{"ok":true}', { status: 200 })
    )
    vi.stubGlobal('fetch', mockFetch)

    await apiClient('/stories/abc123', { method: 'DELETE' })

    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toContain('/stories/abc123')
    expect(options.method).toBe('DELETE')
    expect(options.headers.Authorization).toBe('Bearer test-jwt')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd packages/member-web && bun run test src/__tests__/stories-delete.test.ts
```

Expected: FAIL — `apiClient` not imported yet (will be a module resolution check at minimum; if it passes skip to step 4).

- [ ] **Step 3: Add `useDeleteStory` to stories.ts**

Open `packages/member-web/src/lib/queries/stories.ts` and append after the last export:

```ts
export function useDeleteStory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiClient(`/stories/${id}`, { method: 'DELETE' }),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: storyKeys.feed() })
      qc.removeQueries({ queryKey: storyKeys.detail(id) })
    },
  })
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
cd packages/member-web && bun run test src/__tests__/stories-delete.test.ts
```

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add packages/member-web/src/lib/queries/stories.ts packages/member-web/src/__tests__/stories-delete.test.ts
git commit -m "feat: add useDeleteStory mutation"
```

---

### Task 2: Delete on story detail page

**Files:**
- Modify: `packages/member-web/src/app/stories/[id]/StoryPageClient.tsx`

**Interfaces:**
- Consumes: `useDeleteStory()` from `../../../lib/queries/stories` — call `deleteMutation.mutate(id, { onSuccess: () => router.push('/') })`

- [ ] **Step 1: Add import and state**

In `StoryPageClient.tsx`, add `useDeleteStory` to the import from `'../../../lib/queries/stories'`:

```ts
import { useStory, useStoryHighlights, useStoryComments, useReactToStory, useMarkRead, useCreateHighlight, useCreateStoryComment, useCreateHighlightComment, useDeleteStory } from '../../../lib/queries/stories'
```

Inside the `StoryPage` component, after the existing mutation declarations, add:

```ts
const deleteMutation    = useDeleteStory()
const [confirmingDelete, setConfirmingDelete] = useState(false)
```

(`useState` is already imported.)

- [ ] **Step 2: Replace the header right-cell**

Find this block (lines ~120–130):

```tsx
{user && story.isOwnedByMe ? (
  <button
    onClick={() => router.push(`/stories/${id}/edit`)}
    className="smallcaps"
    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--brick)' }}
  >
    ✎ Sunting
  </button>
) : (
  <div />
)}
```

Replace it with:

```tsx
{user && story.isOwnedByMe ? (
  confirmingDelete ? (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>Yakin hapus?</span>
      <button
        onClick={() => deleteMutation.mutate(id, { onSuccess: () => router.push('/') })}
        disabled={deleteMutation.isPending}
        className="smallcaps"
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 9, color: 'var(--brick)' }}
      >
        Ya, Hapus
      </button>
      <button
        onClick={() => setConfirmingDelete(false)}
        className="smallcaps"
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 9, color: 'var(--ink-mute)' }}
      >
        Batal
      </button>
    </div>
  ) : (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <button
        onClick={() => router.push(`/stories/${id}/edit`)}
        className="smallcaps"
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--brick)' }}
      >
        ✎ Sunting
      </button>
      <button
        onClick={() => setConfirmingDelete(true)}
        className="smallcaps"
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink-mute)' }}
      >
        × Hapus
      </button>
    </div>
  )
) : (
  <div />
)}
```

- [ ] **Step 3: Manual verify**

Start member-web (`make start` or `bun run dev:member`). Open a story you authored. Confirm:
- "✎ Sunting" and "× Hapus" both appear in the top-right
- Clicking "× Hapus" shows "Yakin hapus? · Ya, Hapus · Batal"
- Clicking "Batal" restores the original buttons
- Clicking "Ya, Hapus" deletes the story and navigates to `/`
- Opening the same story URL after deletion returns 404

- [ ] **Step 4: Commit**

```bash
git add packages/member-web/src/app/stories/[id]/StoryPageClient.tsx
git commit -m "feat: add inline delete confirm on story detail page"
```

---

### Task 3: Delete on edit page

**Files:**
- Modify: `packages/member-web/src/app/stories/[id]/edit/EditStoryClient.tsx`

**Interfaces:**
- Consumes: `useDeleteStory()` from `'../../../../lib/queries/stories'` — call `deleteMutation.mutate(id, { onSuccess: () => router.push('/me') })`

- [ ] **Step 1: Add import, mutation, and state**

In `EditStoryClient.tsx`, update the import from `'../../../../lib/queries/stories'`:

```ts
import { useStory, useUpdateStory, usePublishStory, useDeleteStory } from '../../../../lib/queries/stories'
```

Inside `EditStoryForm`, after the existing hook declarations, add:

```ts
const deleteMutation = useDeleteStory()
const [confirmingDelete, setConfirmingDelete] = useState(false)
```

(`useState` is already imported.)

- [ ] **Step 2: Add delete section below the editor**

Find the closing `</div>` of the outer container (the last `</div>` before `}` in the `return` block). Insert this block just before it (after the `<RichEditor ... />` div):

```tsx
<div style={{ padding: '32px 22px 24px' }}>
  {confirmingDelete ? (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <span style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>Yakin hapus?</span>
      <button
        onClick={() => deleteMutation.mutate(id, { onSuccess: () => router.push('/me') })}
        disabled={deleteMutation.isPending}
        className="smallcaps"
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--brick)' }}
      >
        Ya, Hapus
      </button>
      <button
        onClick={() => setConfirmingDelete(false)}
        className="smallcaps"
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink-mute)' }}
      >
        Batal
      </button>
    </div>
  ) : (
    <button
      onClick={() => setConfirmingDelete(true)}
      className="smallcaps"
      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink-mute)', padding: 0 }}
    >
      × Hapus Cerita
    </button>
  )}
</div>
```

- [ ] **Step 3: Manual verify**

Navigate to `/stories/<id>/edit` for a story you authored. Confirm:
- "× Hapus Cerita" appears below the editor
- Clicking it shows "Yakin hapus? · Ya, Hapus · Batal"
- "Batal" restores the single button
- "Ya, Hapus" deletes and navigates to `/me`
- The deleted story no longer appears in "Cerita Saya" on `/me`

- [ ] **Step 4: Commit**

```bash
git add packages/member-web/src/app/stories/[id]/edit/EditStoryClient.tsx
git commit -m "feat: add inline delete confirm on edit page"
```

---

### Task 4: Delete on "Cerita Saya" list (/me)

**Files:**
- Modify: `packages/member-web/src/app/me/page.tsx`

**Interfaces:**
- Consumes: `useDeleteStory()` from `'../../lib/queries/stories'` — call `deleteStory.mutate(s.id, { onSuccess: () => setConfirmingDeleteId(null) })`; `useMeStories` query auto-refetches after `storyKeys.feed()` invalidation

- [ ] **Step 1: Add import, mutation, and state**

In `me/page.tsx`, add a new import line after the existing imports:

```ts
import { useDeleteStory } from '../../lib/queries/stories'
```

Inside `MePage`, after the existing hook declarations, add:

```ts
const deleteStory = useDeleteStory()
const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null)
```

(`useState` is already imported.)

- [ ] **Step 2: Replace the action row in the story map**

Find the story row's action div (lines ~239–248):

```tsx
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 4 }}>
  <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>
    {new Date(s.createdAt).toLocaleDateString('id-ID')} · {s._count?.reactions ?? 0} reaksi
  </div>
  <button
    onClick={() => router.push(`/stories/${s.id}/edit`)}
    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--brick)', letterSpacing: '0.04em' }}
  >
    ✎ Sunting
  </button>
</div>
```

Replace it with:

```tsx
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 4 }}>
  <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>
    {new Date(s.createdAt).toLocaleDateString('id-ID')} · {s._count?.reactions ?? 0} reaksi
  </div>
  {confirmingDeleteId === s.id ? (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>Yakin hapus?</span>
      <button
        onClick={() => deleteStory.mutate(s.id, { onSuccess: () => setConfirmingDeleteId(null) })}
        disabled={deleteStory.isPending}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--brick)' }}
      >
        Ya
      </button>
      <button
        onClick={() => setConfirmingDeleteId(null)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}
      >
        Batal
      </button>
    </div>
  ) : (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <button
        onClick={() => router.push(`/stories/${s.id}/edit`)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--brick)', letterSpacing: '0.04em' }}
      >
        ✎ Sunting
      </button>
      <button
        onClick={() => setConfirmingDeleteId(s.id)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}
      >
        × Hapus
      </button>
    </div>
  )}
</div>
```

- [ ] **Step 3: Manual verify**

Go to `/me`. In "Cerita Saya", confirm:
- Each story row shows "✎ Sunting" and "× Hapus" side by side
- Clicking "× Hapus" on one row shows "Yakin hapus? · Ya · Batal" only on that row
- Clicking "Batal" restores the buttons
- Clicking "Ya" removes the story from the list
- Only one row can be in confirming state at a time (clicking "× Hapus" on another row while one is confirming resets to the new row)

- [ ] **Step 4: Commit**

```bash
git add packages/member-web/src/app/me/page.tsx
git commit -m "feat: add inline delete confirm on me page story list"
```
