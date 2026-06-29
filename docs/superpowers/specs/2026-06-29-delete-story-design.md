# Delete Story Feature — Design Spec

**Date:** 2026-06-29
**Status:** Approved

## Overview

Allow authors to delete their own stories from three surfaces in member-web. The backend endpoint already exists; this spec covers only the frontend changes needed.

## Backend

`DELETE /api/v1/stories/:id` is already implemented in `packages/backend/src/routes/stories.ts:120–126`.

- Requires auth (`requireAuth`, `requireActive`)
- Returns 403 if `story.authorId !== userId`
- Hard-deletes the story row (cascades to highlights, comments, reactions via Prisma)
- Returns `{ ok: true }` on success

No backend changes needed.

## Frontend

### New mutation: `useDeleteStory`

Add to `packages/member-web/src/lib/queries/stories.ts`:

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

Navigation after deletion is handled by the calling component.

### Confirmation UX

All three surfaces use the same inline confirmation pattern:

1. Author sees a "× Hapus" text button (styled muted, not prominent)
2. Clicking it toggles a local `confirmingDelete` boolean to `true`
3. The button area is replaced with: `Yakin hapus? · **Ya, Hapus** · Batal` inline
4. "Ya, Hapus" fires the mutation; "Batal" resets `confirmingDelete` to `false`
5. While the mutation is pending, the "Ya, Hapus" button is disabled

No shared component is needed — the pattern is simple enough to inline on each surface.

### Surface 1 — Story detail page

**File:** `packages/member-web/src/app/stories/[id]/StoryPageClient.tsx`

The top-right header cell currently renders "✎ Sunting" when `story.isOwnedByMe`. Change this to show both actions:

- Normal state: "✎ Sunting" and "× Hapus" side by side (small text buttons, "× Hapus" in `var(--ink-mute)`)
- Confirming state: inline "Yakin hapus? · Ya, Hapus · Batal" row replacing both buttons

After successful deletion: `router.push('/')` (back to home feed).

### Surface 2 — Edit page

**File:** `packages/member-web/src/app/stories/[id]/edit/EditStoryClient.tsx`

Add a "Hapus Cerita" action at the bottom of the edit form (below the editor area), styled as a small muted-red text link. Positioned with padding to keep it visually separated from the editor content.

- Normal state: "× Hapus Cerita" small text button
- Confirming state: inline "Yakin hapus? · Ya, Hapus · Batal"

After successful deletion: `router.push('/me')`.

### Surface 3 — "Cerita Saya" list on /me

**File:** `packages/member-web/src/app/me/page.tsx`

Each story row's action row currently has "✎ Sunting". Add "× Hapus" alongside it.

- Use a single `confirmingDeleteId: string | null` state (outside the map) to track which row is in confirming state — only one row can be confirming at a time
- Normal state: "✎ Sunting" + "× Hapus" per row
- Confirming state for that row: "Yakin hapus? · Ya, Hapus · Batal" replaces the action buttons
- "Batal" sets `confirmingDeleteId` back to `null`

After successful deletion: query invalidation handles the list update automatically (`useMeStories` is refetched).

## Success criteria

- Author can delete any of their own stories from all three surfaces
- Non-authors cannot see the delete button (gated by `isOwnedByMe` or session userId)
- All three surfaces show the inline "Yakin hapus?" confirmation before mutating
- After deletion, the user is navigated away (detail/edit) or the list updates (me page)
- Backend returns 403 for non-owners (existing behaviour, no change needed)
