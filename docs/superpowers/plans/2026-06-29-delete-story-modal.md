# Delete Story Modal Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the inline confirmation pattern on all three delete-story surfaces with a shared bottom sheet modal, and enlarge the "× Hapus" trigger buttons to be mobile-friendly.

**Architecture:** One new shared `DeleteConfirmModal` component (modelled on the existing `ReportModal` bottom sheet pattern). Three surfaces each drop their `confirmingDelete`/`confirmingDeleteId` toggle state, replace it with a `showDeleteModal` / `deletingStoryId` boolean/string state, and render the modal. The `useDeleteStory` mutation and all navigation/cache logic are unchanged.

**Tech Stack:** Next.js 15 App Router, React 18, inline CSS with CSS variables, TypeScript.

## Global Constraints

- All inline styles use CSS variables only: `var(--paper)`, `var(--brick)`, `var(--ink)`, `var(--ink-mute)`, `var(--paper-2)`, `var(--paper-3)`, `var(--font-meta)`, `var(--font-display)`, `var(--font-body)` — no hardcoded colours
- `className="smallcaps"` for small-caps meta text
- All copy is Indonesian
- Bottom sheet pattern: `position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'flex-end'`; clicking backdrop closes modal; inner sheet has `width: '100%', background: 'var(--paper)', borderTop: '0.5px solid var(--ink)', padding: '20px 22px 40px'`
- Trigger button minimum touch target: `padding: '8px 12px'`, `minHeight: 36`, `fontSize: 11`

---

## File Map

| File | Change |
|------|--------|
| `packages/member-web/src/components/story/DeleteConfirmModal.tsx` | **Create** — shared bottom sheet modal |
| `packages/member-web/src/app/stories/[id]/StoryPageClient.tsx` | Modify — swap inline confirm for modal |
| `packages/member-web/src/app/stories/[id]/edit/EditStoryClient.tsx` | Modify — swap inline confirm for modal |
| `packages/member-web/src/app/me/page.tsx` | Modify — swap inline confirm for modal |

---

### Task 1: `DeleteConfirmModal` component

**Files:**
- Create: `packages/member-web/src/components/story/DeleteConfirmModal.tsx`

**Interfaces:**
- Produces:
  ```ts
  export function DeleteConfirmModal(props: {
    storyTitle: string
    onClose: () => void
    onConfirm: () => void
    isPending: boolean
  }): JSX.Element
  ```

- [ ] **Step 1: Create the component file**

Create `packages/member-web/src/components/story/DeleteConfirmModal.tsx` with this exact content:

```tsx
'use client'

interface DeleteConfirmModalProps {
  storyTitle: string
  onClose: () => void
  onConfirm: () => void
  isPending: boolean
}

export function DeleteConfirmModal({ storyTitle, onClose, onConfirm, isPending }: DeleteConfirmModalProps) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.45)', display: 'flex',
        alignItems: 'flex-end',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', background: 'var(--paper)',
          borderTop: '0.5px solid var(--ink)',
          padding: '20px 22px 40px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span className="smallcaps" style={{ fontSize: 10, letterSpacing: '0.1em' }}>Hapus Cerita</span>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--ink-mute)', lineHeight: 1, padding: '0 4px' }}
          >
            ×
          </button>
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--ink)', marginTop: 16, marginBottom: 8 }}>
          {storyTitle}
        </div>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, fontStyle: 'italic', color: 'var(--ink-mute)', margin: '0 0 24px' }}>
          Cerita yang dihapus tidak dapat dikembalikan.
        </p>
        <button
          onClick={onConfirm}
          disabled={isPending}
          style={{
            width: '100%', padding: '13px',
            background: isPending ? 'var(--paper-2)' : 'var(--brick)',
            color: isPending ? 'var(--ink-mute)' : 'var(--paper-3)',
            border: isPending ? '0.5px solid var(--ink-mute)' : 'none',
            fontFamily: 'var(--font-meta)', fontSize: 11,
            letterSpacing: '0.08em', textTransform: 'uppercase' as const,
            cursor: isPending ? 'default' : 'pointer',
          }}
        >
          {isPending ? 'Menghapus...' : 'Ya, Hapus'}
        </button>
        <button
          onClick={onClose}
          style={{
            width: '100%', marginTop: 10, padding: '13px',
            background: 'transparent',
            border: '0.5px solid var(--ink-mute)',
            color: 'var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 11,
            letterSpacing: '0.08em', textTransform: 'uppercase' as const,
            cursor: 'pointer',
          }}
        >
          Batal
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript is clean**

```bash
cd packages/member-web && bunx tsc --noEmit 2>&1 | grep "DeleteConfirmModal" | head -10
```

Expected: no output (no errors).

- [ ] **Step 3: Commit**

```bash
git add packages/member-web/src/components/story/DeleteConfirmModal.tsx
git commit -m "feat: add DeleteConfirmModal bottom sheet component"
```

---

### Task 2: Story detail page

**Files:**
- Modify: `packages/member-web/src/app/stories/[id]/StoryPageClient.tsx`

**Interfaces:**
- Consumes: `DeleteConfirmModal` from `'../../../components/story/DeleteConfirmModal'`
- Consumes: `useDeleteStory` already imported from `'../../../lib/queries/stories'`

- [ ] **Step 1: Update import**

In `StoryPageClient.tsx`, add `DeleteConfirmModal` to the imports:

```ts
import { DeleteConfirmModal } from '../../../components/story/DeleteConfirmModal'
```

- [ ] **Step 2: Replace confirming state**

Find:
```ts
const [confirmingDelete, setConfirmingDelete] = useState(false)
```

Replace with:
```ts
const [showDeleteModal, setShowDeleteModal] = useState(false)
```

- [ ] **Step 3: Replace the header owner cell**

Find the entire block:
```tsx
{user && story.isOwnedByMe ? (
  confirmingDelete ? (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>Yakin hapus?</span>
      <button
        onClick={() => deleteMutation.mutate(id, {
          onSuccess: () => router.push('/'),
          onError: () => setConfirmingDelete(false),
        })}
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

Replace with:
```tsx
{user && story.isOwnedByMe ? (
  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
    <button
      onClick={() => router.push(`/stories/${id}/edit`)}
      className="smallcaps"
      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--brick)', padding: '8px 12px', minHeight: 36 }}
    >
      ✎ Sunting
    </button>
    <button
      onClick={() => setShowDeleteModal(true)}
      className="smallcaps"
      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--ink-mute)', padding: '8px 12px', minHeight: 36 }}
    >
      × Hapus
    </button>
  </div>
) : (
  <div />
)}
```

- [ ] **Step 4: Add modal render**

Find the closing `<TabBar />` line near the end of the return block. Just before it, add:

```tsx
{showDeleteModal && (
  <DeleteConfirmModal
    storyTitle={story.title}
    onClose={() => setShowDeleteModal(false)}
    onConfirm={() => deleteMutation.mutate(id, {
      onSuccess: () => router.push('/'),
      onError: () => setShowDeleteModal(false),
    })}
    isPending={deleteMutation.isPending}
  />
)}
```

- [ ] **Step 5: Verify TypeScript is clean**

```bash
cd packages/member-web && bunx tsc --noEmit 2>&1 | grep "StoryPageClient" | head -10
```

Expected: no output.

- [ ] **Step 6: Commit**

```bash
git add packages/member-web/src/app/stories/[id]/StoryPageClient.tsx
git commit -m "feat: replace inline delete confirm with modal on story detail page"
```

---

### Task 3: Edit page

**Files:**
- Modify: `packages/member-web/src/app/stories/[id]/edit/EditStoryClient.tsx`

**Interfaces:**
- Consumes: `DeleteConfirmModal` from `'../../../../components/story/DeleteConfirmModal'`
- Consumes: `useDeleteStory` already imported from `'../../../../lib/queries/stories'`

- [ ] **Step 1: Update import**

In `EditStoryClient.tsx`, add `DeleteConfirmModal` to the imports:

```ts
import { DeleteConfirmModal } from '../../../../components/story/DeleteConfirmModal'
```

- [ ] **Step 2: Replace confirming state**

Find:
```ts
const [confirmingDelete, setConfirmingDelete] = useState(false)
```

Replace with:
```ts
const [showDeleteModal, setShowDeleteModal] = useState(false)
```

- [ ] **Step 3: Replace the bottom delete section**

Find the entire block at the bottom of the form's return:
```tsx
<div style={{ padding: '32px 22px 24px' }}>
  {confirmingDelete ? (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <span style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>Yakin hapus?</span>
      <button
        onClick={() => deleteMutation.mutate(id, {
          onSuccess: () => router.push('/me'),
          onError: () => setConfirmingDelete(false),
        })}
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

Replace with:
```tsx
<div style={{ padding: '32px 22px 24px' }}>
  <button
    onClick={() => setShowDeleteModal(true)}
    className="smallcaps"
    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--ink-mute)', padding: '8px 12px', minHeight: 36 }}
  >
    × Hapus Cerita
  </button>
</div>
{showDeleteModal && (
  <DeleteConfirmModal
    storyTitle={story.title}
    onClose={() => setShowDeleteModal(false)}
    onConfirm={() => deleteMutation.mutate(id, {
      onSuccess: () => router.push('/me'),
      onError: () => setShowDeleteModal(false),
    })}
    isPending={deleteMutation.isPending}
  />
)}
```

- [ ] **Step 4: Verify TypeScript is clean**

```bash
cd packages/member-web && bunx tsc --noEmit 2>&1 | grep "EditStoryClient" | head -10
```

Expected: no output.

- [ ] **Step 5: Commit**

```bash
git add packages/member-web/src/app/stories/[id]/edit/EditStoryClient.tsx
git commit -m "feat: replace inline delete confirm with modal on edit page"
```

---

### Task 4: /me "Cerita Saya" list

**Files:**
- Modify: `packages/member-web/src/app/me/page.tsx`

**Interfaces:**
- Consumes: `DeleteConfirmModal` from `'../../components/story/DeleteConfirmModal'`
- Consumes: `useDeleteStory` already imported from `'../../lib/queries/stories'`
- Consumes: `userKeys.meStories()` from `'../../lib/queries/users'` (already imported via `userKeys`)

- [ ] **Step 1: Update import**

In `me/page.tsx`, add `DeleteConfirmModal` to the stories import:

```ts
import { useDeleteStory, DeleteConfirmModal } from '../../lib/queries/stories'
```

Wait — `DeleteConfirmModal` is a component, not a query. Use a separate import:

```ts
import { DeleteConfirmModal } from '../../components/story/DeleteConfirmModal'
```

(The existing `import { useDeleteStory } from '../../lib/queries/stories'` stays as-is.)

- [ ] **Step 2: Replace confirming state**

Find:
```ts
const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null)
```

Replace with:
```ts
const [deletingStoryId, setDeletingStoryId] = useState<string | null>(null)
```

- [ ] **Step 3: Replace the per-row action area**

Find the entire action row in the `.map((s: any) => ...)` block:
```tsx
{confirmingDeleteId === s.id ? (
  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
    <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>Yakin hapus?</span>
    <button
      onClick={() => deleteStory.mutate(s.id, {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: userKeys.meStories() })
          setConfirmingDeleteId(null)
        },
        onError: () => setConfirmingDeleteId(null),
      })}
      disabled={deleteStory.isPending && deleteStory.variables === s.id}
      className="smallcaps"
      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--brick)' }}
    >
      Ya, Hapus
    </button>
    <button
      onClick={() => setConfirmingDeleteId(null)}
      className="smallcaps"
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
```

Replace with:
```tsx
<div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
  <button
    onClick={() => router.push(`/stories/${s.id}/edit`)}
    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px 12px', minHeight: 36, fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--brick)', letterSpacing: '0.04em' }}
  >
    ✎ Sunting
  </button>
  <button
    onClick={() => setDeletingStoryId(s.id)}
    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px 12px', minHeight: 36, fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)' }}
  >
    × Hapus
  </button>
</div>
```

- [ ] **Step 4: Add modal render**

Find `<TabBar />` near the end of the component's return block. Just before it, add:

```tsx
{deletingStoryId && (
  <DeleteConfirmModal
    storyTitle={stories.find((s: any) => s.id === deletingStoryId)?.title ?? ''}
    onClose={() => setDeletingStoryId(null)}
    onConfirm={() => deleteStory.mutate(deletingStoryId, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: userKeys.meStories() })
        setDeletingStoryId(null)
      },
      onError: () => setDeletingStoryId(null),
    })}
    isPending={deleteStory.isPending}
  />
)}
```

- [ ] **Step 5: Verify TypeScript is clean**

```bash
cd packages/member-web && bunx tsc --noEmit 2>&1 | grep "me/page" | head -10
```

Expected: no output.

- [ ] **Step 6: Commit**

```bash
git add packages/member-web/src/app/me/page.tsx
git commit -m "feat: replace inline delete confirm with modal on me page"
```
