# Report Inappropriate Content — Design Spec
_Date: 2026-06-05_

## Overview

Allow logged-in members to report a story or comment as inappropriate. Each user can report a given target only once (first submission wins). The admin already has a dashboard to review pending reports.

---

## Backend

### 1. Unique constraint on `Report`

Add `@@unique([reporterId, targetType, targetId])` to the `Report` model in `schema.prisma` so the database enforces one report per (user, type, target) triple.

Create migration: `20260605000000_report_unique_constraint`.

### 2. Story report route (existing — update only)

`POST /api/v1/stories/:id/report` already exists. Wrap the `prisma.report.create` call in a try/catch. On a unique-constraint violation (`P2002`) return `200 { ok: true }` silently instead of a 500 error.

### 3. Comment report route (new)

`POST /api/v1/stories/:storyId/comments/:commentId/report`

- Requires auth (`requireAuth`)
- Body: `{ reason: string }` (min 1, max 500) — validated with Zod
- Creates `Report` with `targetType: 'COMMENT'`, `targetId: commentId`
- Same duplicate-suppression try/catch as story route
- Returns `201 { ok: true }` on create, `200 { ok: true }` on duplicate

Mounted on `commentRoutes` (which is already mounted under `/stories` in the main router).

---

## Frontend

### `ReportModal` component

**Location:** `packages/member-web/src/components/story/ReportModal.tsx`

**Props:**
```ts
interface ReportModalProps {
  targetType: 'STORY' | 'COMMENT'
  targetId: string
  storyId: string        // needed for comment report URL
  onClose: () => void
}
```

**Layout:** Fixed full-screen overlay (semi-transparent backdrop) with a bottom-anchored panel, matching the app's existing ink/paper aesthetic.

**Contents:**
1. Header: "Laporkan Konten" (smallcaps) + close button (×)
2. Four preset reason chips (single-select, tap to toggle):
   - "Tidak pantas / vulgar"
   - "Spam atau promosi"
   - "Mengandung kekerasan"
   - "Melanggar privasi"
3. Free-text textarea: label "Alasan lainnya (opsional)", max 500 chars
4. Submit button — disabled until at least one chip is selected or free-text is non-empty
5. On submit: calls the appropriate mutation, then closes modal + shows toast

**Final reason sent to API:** if a chip is selected AND free-text is filled → concatenate as `"<chip> — <custom>"`. If only chip → chip label. If only free-text → free-text.

### Toast

A simple fixed-position toast at the bottom of the screen: "Laporan terkirim" in smallcaps, brick colour, auto-dismisses after 2.5 s. Implemented as local state in `StoryPageClient` passed down as a callback, or as a self-contained component inside `ReportModal` that renders and auto-removes itself.

Use self-contained approach inside `ReportModal`: after `onClose()` is called, a brief overlay/banner appears before unmounting. Keeps the parent components clean.

### Mutations (`lib/queries/stories.ts`)

Add two mutations:

```ts
export function useReportStory() { ... }   // POST /stories/:id/report
export function useReportComment() { ... } // POST /stories/:storyId/comments/:commentId/report
```

Both accept `{ id, storyId?, reason }` and call `apiClient`.

### Story report button (`StoryPageClient.tsx`)

Add a small "⚑ Laporkan" text button to the story actions area (near the existing reaction button). Visible only when:
- User is logged in
- User is not the story author

On click: opens `ReportModal` with `targetType="STORY"`, `targetId=story.id`.

### Comment report button (`CommentThread.tsx`)

Add a small "Laporkan" text link next to the existing "↩ Balas" button on each `CommentItem`. Visible only when:
- `onReport` callback is provided (caller controls visibility)
- User is not the comment author (checked via `comment.user.id !== currentUserId`)

`CommentThread` receives an `onReport?: (commentId: string) => void` prop from `StoryPageClient`. `StoryPageClient` provides this only when user is logged in.

On click: opens `ReportModal` with `targetType="COMMENT"`, `targetId=commentId`, `storyId=storyId`.

---

## Out of scope

- Reporting highlight comments (HighlightCommentSection) — can be added later
- Reporting users directly from member-web
- Any UI change to already-reported content (no badge/lock shown)
- Rate limiting
