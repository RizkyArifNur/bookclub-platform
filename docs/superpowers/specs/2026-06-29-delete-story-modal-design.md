# Delete Story — Modal Confirmation Redesign Spec

**Date:** 2026-06-29
**Status:** Approved
**Supersedes:** Inline confirmation UX from `2026-06-29-delete-story-design.md`

## Problem

The inline "Yakin hapus?" confirmation implemented in the initial delete-story feature uses very small text buttons (~9–10px font, no padding) that are difficult to tap accurately on mobile. The design also keeps the confirmation in the same compact header row or list row, which is cramped.

## Solution

Replace the inline confirmation pattern on all three surfaces with a shared bottom sheet modal, and increase the touch target size of the "× Hapus" trigger button.

## New Component: `DeleteConfirmModal`

**File:** `packages/member-web/src/components/story/DeleteConfirmModal.tsx`

### Props

```ts
interface DeleteConfirmModalProps {
  storyTitle: string
  onClose: () => void
  onConfirm: () => void
  isPending: boolean
}
```

### Visual structure

Bottom sheet — same pattern as `ReportModal`:
- Outer div: `position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'flex-end'`
- Clicking backdrop calls `onClose`
- Inner div: `width: '100%', background: 'var(--paper)', borderTop: '0.5px solid var(--ink)', padding: '20px 22px 40px'`
- Clicking inner div stops propagation

### Content (top to bottom)

1. **Header row** — "Hapus Cerita" in smallcaps (fontSize 10, letterSpacing 0.1em) on the left; `×` close button on the right (fontSize 18, color `var(--ink-mute)`, calls `onClose`)

2. **Story title** — `storyTitle` in `var(--font-display)`, fontSize 18, marginTop 16, marginBottom 8, color `var(--ink)`

3. **Warning text** — "Cerita yang dihapus tidak dapat dikembalikan." in `var(--font-body)`, fontSize 13, fontStyle italic, color `var(--ink-mute)`, marginBottom 24

4. **"Ya, Hapus" button** — full-width (`width: '100%'`), padding 13px, background `var(--brick)`, color `var(--paper-3)`, fontFamily `var(--font-meta)`, fontSize 11, letterSpacing 0.08em, textTransform uppercase. Disabled + shows "Menghapus..." when `isPending`. Calls `onConfirm`.

5. **"Batal" button** — full-width, marginTop 10, padding 13px, background transparent, border `0.5px solid var(--ink-mute)`, color `var(--ink-mute)`, same font/size. Calls `onClose`.

## "× Hapus" Trigger Button (all 3 surfaces)

Current buttons are too small for mobile (~9–10px font, no padding). New sizing:
- `fontSize: 11`
- `padding: '8px 12px'`
- `minHeight: 36`

This applies to:
- The "× Hapus" button in the story detail page header (alongside "✎ Sunting")
- The "× Hapus Cerita" button at the bottom of the edit page
- The "× Hapus" button per row on the `/me` "Cerita Saya" list

## State Changes Per Surface

### Story detail page (`StoryPageClient.tsx`)

Remove: `confirmingDelete: boolean`, `setConfirmingDelete`

Add: `showDeleteModal: boolean` state

- "× Hapus" button sets `showDeleteModal` to `true`
- Renders `<DeleteConfirmModal storyTitle={story.title} onClose={() => setShowDeleteModal(false)} onConfirm={...} isPending={deleteMutation.isPending} />` when `showDeleteModal` is true
- `onConfirm`: `() => deleteMutation.mutate(id, { onSuccess: () => router.push('/'), onError: () => setShowDeleteModal(false) })`

### Edit page (`EditStoryClient.tsx`)

Remove: `confirmingDelete: boolean`, `setConfirmingDelete`

Add: `showDeleteModal: boolean` state

- "× Hapus Cerita" button sets `showDeleteModal` to `true`
- Renders `<DeleteConfirmModal>` when `showDeleteModal` is true
- `onConfirm`: `() => deleteMutation.mutate(id, { onSuccess: () => router.push('/me'), onError: () => setShowDeleteModal(false) })`

### /me page (`me/page.tsx`)

Remove: `confirmingDeleteId: string | null`, `setConfirmingDeleteId`

Add: `deletingStoryId: string | null` state

- "× Hapus" per row sets `deletingStoryId` to `s.id`
- Renders `<DeleteConfirmModal>` when `deletingStoryId` is not null, using the matching story's title
- `onConfirm`: `() => deleteStory.mutate(deletingStoryId, { onSuccess: () => { qc.invalidateQueries({ queryKey: userKeys.meStories() }); setDeletingStoryId(null) }, onError: () => setDeletingStoryId(null) })`

## Import

All three surfaces import from:
```ts
import { DeleteConfirmModal } from '../../../components/story/DeleteConfirmModal'  // detail page
import { DeleteConfirmModal } from '../../../../components/story/DeleteConfirmModal'  // edit page
import { DeleteConfirmModal } from '../../components/story/DeleteConfirmModal'  // me page
```

## What Does NOT Change

- `useDeleteStory` mutation in `stories.ts` — unchanged
- Backend `DELETE /api/v1/stories/:id` — unchanged
- Author-only gating logic on each surface — unchanged
- Navigation after deletion — unchanged
- `onError` reset behaviour — unchanged (moved into modal's `onConfirm` wrapper)
