# Report Inappropriate Content — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let logged-in members report a story or comment as inappropriate via a modal with preset reasons + optional free text; one report per user per target (first wins).

**Architecture:** Backend enforces uniqueness via a DB constraint and two routes (story: existing + patched, comment: new). Frontend adds a shared `ReportModal` component opened from `StoryPageClient` (story) and `CommentThread` (comment).

**Tech Stack:** Hono + Prisma (backend), Next.js 15 + TanStack Query + inline styles (member-web)

---

### Task 1: Add unique constraint to Report model

**Files:**
- Modify: `packages/backend/prisma/schema.prisma` — add `@@unique` to Report
- Create: `packages/backend/prisma/migrations/20260605000001_report_unique_constraint/migration.sql`

- [ ] **Step 1: Update schema**

In `packages/backend/prisma/schema.prisma`, find the `Report` model and add the unique constraint:

```prisma
model Report {
  id         String       @id @default(uuid())
  reporterId String
  reporter   User         @relation("ReporterReports", fields: [reporterId], references: [id])
  targetType ReportTarget
  targetId   String
  reason     String
  status     ReportStatus @default(PENDING)
  createdAt  DateTime     @default(now())

  @@unique([reporterId, targetType, targetId])
}
```

- [ ] **Step 2: Create migration file**

```bash
mkdir -p packages/backend/prisma/migrations/20260605000001_report_unique_constraint
```

Write `packages/backend/prisma/migrations/20260605000001_report_unique_constraint/migration.sql`:

```sql
-- CreateIndex
CREATE UNIQUE INDEX "Report_reporterId_targetType_targetId_key" ON "Report"("reporterId", "targetType", "targetId");
```

- [ ] **Step 3: Apply migration**

```bash
sudo docker exec bookclub-platform-backend-1 bunx prisma migrate deploy
```

Expected output includes: `Applying migration 20260605000001_report_unique_constraint` and `All migrations have been successfully applied.`

- [ ] **Step 4: Commit**

```bash
git add packages/backend/prisma/schema.prisma packages/backend/prisma/migrations/
git commit -m "feat(backend): add unique constraint to Report (one per user per target)"
```

---

### Task 2: Patch story report route to handle duplicates

**Files:**
- Modify: `packages/backend/src/routes/stories.ts:173-188`

- [ ] **Step 1: Replace the story report handler**

Find the existing `storyRoutes.post('/:id/report', ...)` block and replace it:

```typescript
storyRoutes.post(
  '/:id/report',
  requireAuth,
  zValidator('json', z.object({ reason: z.string().min(1).max(500) })),
  async (c) => {
    try {
      await prisma.report.create({
        data: {
          reporterId: c.get('userId'),
          targetType: 'STORY',
          targetId:   c.req.param('id'),
          reason:     c.req.valid('json').reason,
        },
      })
      return c.json({ ok: true }, 201)
    } catch (e: any) {
      if (e?.code === 'P2002') return c.json({ ok: true })
      throw e
    }
  }
)
```

- [ ] **Step 2: Verify backend reloads**

```bash
sudo docker logs bookclub-platform-backend-1 --tail 5
```

Expected: no crash, last line shows the dev server is running.

- [ ] **Step 3: Commit**

```bash
git add packages/backend/src/routes/stories.ts
git commit -m "feat(backend): suppress duplicate story report (P2002 → 200 ok)"
```

---

### Task 3: Add comment report route

**Files:**
- Modify: `packages/backend/src/routes/comments.ts` — add new POST route at end of file

- [ ] **Step 1: Add the route**

Append to `packages/backend/src/routes/comments.ts` (after the `delete` route):

```typescript
commentRoutes.post(
  '/:id/comments/:cid/report',
  requireAuth,
  zValidator('json', z.object({ reason: z.string().min(1).max(500) })),
  async (c) => {
    try {
      await prisma.report.create({
        data: {
          reporterId: c.get('userId'),
          targetType: 'COMMENT',
          targetId:   c.req.param('cid'),
          reason:     c.req.valid('json').reason,
        },
      })
      return c.json({ ok: true }, 201)
    } catch (e: any) {
      if (e?.code === 'P2002') return c.json({ ok: true })
      throw e
    }
  }
)
```

- [ ] **Step 2: Smoke test with curl**

Get a valid auth token first (log in via the member-web), then:

```bash
curl -s -X POST https://pustaka-api.capsbreaker.com/api/v1/stories/<any-story-id>/comments/<any-comment-id>/report \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"reason":"test"}' | cat
```

Expected: `{"ok":true}` with status 201. Repeat the same call — expected: `{"ok":true}` with status 200 (duplicate suppressed).

- [ ] **Step 3: Commit**

```bash
git add packages/backend/src/routes/comments.ts
git commit -m "feat(backend): add comment report route with duplicate suppression"
```

---

### Task 4: Add report mutations to stories query module

**Files:**
- Modify: `packages/member-web/src/lib/queries/stories.ts` — append two mutations

- [ ] **Step 1: Add mutations at the end of the file**

```typescript
export function useReportStory() {
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiClient(`/stories/${id}/report`, { method: 'POST', body: JSON.stringify({ reason }) }),
  })
}

export function useReportComment() {
  return useMutation({
    mutationFn: ({ storyId, commentId, reason }: { storyId: string; commentId: string; reason: string }) =>
      apiClient(`/stories/${storyId}/comments/${commentId}/report`, { method: 'POST', body: JSON.stringify({ reason }) }),
  })
}
```

- [ ] **Step 2: Commit**

```bash
git add packages/member-web/src/lib/queries/stories.ts
git commit -m "feat(member-web): add useReportStory and useReportComment mutations"
```

---

### Task 5: Create ReportModal component

**Files:**
- Create: `packages/member-web/src/components/story/ReportModal.tsx`

- [ ] **Step 1: Create the component**

```typescript
'use client'
import { useState } from 'react'
import { useReportStory, useReportComment } from '../../lib/queries/stories'

const PRESET_REASONS = [
  'Tidak pantas / vulgar',
  'Spam atau promosi',
  'Mengandung kekerasan',
  'Melanggar privasi',
]

interface ReportModalProps {
  targetType: 'STORY' | 'COMMENT'
  targetId: string
  storyId: string
  onClose: () => void
}

export function ReportModal({ targetType, targetId, storyId, onClose }: ReportModalProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const [custom, setCustom]     = useState('')
  const [done, setDone]         = useState(false)

  const reportStory   = useReportStory()
  const reportComment = useReportComment()

  const isPending = reportStory.isPending || reportComment.isPending

  const finalReason = selected && custom
    ? `${selected} — ${custom}`
    : selected ?? custom

  const canSubmit = !!finalReason.trim() && !isPending

  async function handleSubmit() {
    if (!canSubmit) return
    if (targetType === 'STORY') {
      await reportStory.mutateAsync({ id: targetId, reason: finalReason })
    } else {
      await reportComment.mutateAsync({ storyId, commentId: targetId, reason: finalReason })
    }
    setDone(true)
    setTimeout(onClose, 2000)
  }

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
        {done ? (
          <div style={{ padding: '24px 0', textAlign: 'center' }}>
            <div className="smallcaps" style={{ color: 'var(--brick)', fontSize: 11, letterSpacing: '0.1em' }}>
              ✓ Laporan terkirim
            </div>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-mute)', fontStyle: 'italic', marginTop: 8 }}>
              Terima kasih. Tim kami akan meninjau laporan ini.
            </p>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span className="smallcaps" style={{ fontSize: 10, letterSpacing: '0.1em' }}>Laporkan Konten</span>
              <button
                onClick={onClose}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--ink-mute)', lineHeight: 1, padding: '0 4px' }}
              >
                ×
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              {PRESET_REASONS.map(r => (
                <button
                  key={r}
                  onClick={() => setSelected(prev => prev === r ? null : r)}
                  style={{
                    padding: '6px 12px',
                    background: selected === r ? 'var(--ink)' : 'transparent',
                    color: selected === r ? 'var(--paper-3)' : 'var(--ink-soft)',
                    border: `0.5px solid ${selected === r ? 'var(--ink)' : 'var(--ink-mute)'}`,
                    fontFamily: 'var(--font-meta)', fontSize: 10,
                    letterSpacing: '0.04em', cursor: 'pointer',
                  }}
                >
                  {r}
                </button>
              ))}
            </div>

            <div style={{ marginBottom: 18 }}>
              <div className="smallcaps" style={{ fontSize: 9, marginBottom: 6 }}>Alasan lainnya (opsional)</div>
              <textarea
                value={custom}
                onChange={e => setCustom(e.target.value)}
                maxLength={500}
                rows={3}
                placeholder="Jelaskan lebih lanjut..."
                style={{
                  width: '100%', background: 'var(--paper)',
                  border: '0.5px solid var(--ink-mute)',
                  padding: '8px 10px', fontFamily: 'var(--font-body)',
                  fontSize: 14, color: 'var(--ink)',
                  resize: 'vertical', boxSizing: 'border-box',
                }}
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              style={{
                width: '100%', padding: '12px',
                background: canSubmit ? 'var(--brick)' : 'var(--paper-2)',
                color: canSubmit ? 'var(--paper-3)' : 'var(--ink-mute)',
                border: canSubmit ? 'none' : '0.5px solid var(--ink-mute)',
                fontFamily: 'var(--font-meta)', fontSize: 11,
                letterSpacing: '0.08em', textTransform: 'uppercase',
                cursor: canSubmit ? 'pointer' : 'default',
              }}
            >
              {isPending ? 'Mengirim...' : 'Kirim Laporan'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add packages/member-web/src/components/story/ReportModal.tsx
git commit -m "feat(member-web): add ReportModal component"
```

---

### Task 6: Add story report button to StoryPageClient

**Files:**
- Modify: `packages/member-web/src/app/stories/[id]/StoryPageClient.tsx`

- [ ] **Step 1: Import ReportModal**

Add to the imports at the top of `StoryPageClient.tsx`:

```typescript
import { ReportModal } from '../../../components/story/ReportModal'
```

- [ ] **Step 2: Add reportTarget state**

In the component body, alongside the other `useState` calls, add:

```typescript
const [reportTarget, setReportTarget] = useState<{ type: 'STORY' | 'COMMENT'; id: string } | null>(null)
```

- [ ] **Step 3: Add the report button to the story actions row**

Find the actions row that contains the "❦ apresiasi" button and "✎ Komentar" button. Add a report button after the comment button, visible only when user is logged in and is not the story author:

```typescript
{user && story.author.id && user.id !== story.author.id && (
  <button
    onClick={() => setReportTarget({ type: 'STORY', id: story.id })}
    style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.04em' }}
  >
    ⚑ Laporkan
  </button>
)}
```

The complete actions row (find the `<div style={{ display: 'flex', justifyContent: 'space-between' ...}}>` containing the apresiasi button) should look like:

```typescript
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
  <button
    onClick={() => requireLogin(() => reactMutation.mutate(id))}
    style={{ display: 'flex', gap: 12, alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer' }}
  >
    <span style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--brick)' }}>❦</span>
    <span style={{ fontFamily: 'var(--font-meta)', fontSize: 11 }}>{story._count.reactions} apresiasi</span>
  </button>
  <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
    {user && story.author.id && user.id !== story.author.id && (
      <button
        onClick={() => setReportTarget({ type: 'STORY', id: story.id })}
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.04em' }}
      >
        ⚑ Laporkan
      </button>
    )}
    <button
      onClick={() => requireLogin(() => setComposerMode('story'))}
      style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-soft)', fontFamily: 'var(--font-meta)', fontSize: 11 }}
    >
      ✎ {user ? 'Komentar' : 'Masuk untuk komentar'}
    </button>
  </div>
</div>
```

- [ ] **Step 4: Render the modal and wire comment reports**

At the end of the JSX, just before `<TabBar />`, add:

```typescript
{reportTarget && (
  <ReportModal
    targetType={reportTarget.type}
    targetId={reportTarget.id}
    storyId={id}
    onClose={() => setReportTarget(null)}
  />
)}
```

Also pass `onReport` to `CommentThread` (replaces the existing `<CommentThread .../>` call):

```typescript
<CommentThread
  comments={comments}
  authorId={story.author.id ?? ''}
  onReply={user ? openStoryReply : undefined}
  onReport={user ? (commentId) => setReportTarget({ type: 'COMMENT', id: commentId }) : undefined}
/>
```

- [ ] **Step 5: Commit**

```bash
git add packages/member-web/src/app/stories/[id]/StoryPageClient.tsx
git commit -m "feat(member-web): add story report button and wire comment report to ReportModal"
```

---

### Task 7: Add report button to CommentThread

**Files:**
- Modify: `packages/member-web/src/components/story/CommentThread.tsx`

- [ ] **Step 1: Add onReport prop to CommentItem and CommentThread**

Replace the full file content:

```typescript
'use client'
import { Avatar } from '../ui/Avatar'

type Comment = {
  id: string; content?: string | null; reaction?: string | null; createdAt: string
  user: { id: string; name: string; avatarUrl?: string }
  replies?: Comment[]
}

const REACTION_LABELS: Record<string, string> = {
  INDAH: 'Indah', MEMBUKA: 'Membuka', HANGAT: 'Hangat', MEMBUAT_BERPIKIR: 'Membuat Berpikir', PILU: 'Pilu',
  RESONANSI: 'Resonansi', TERCERAHKAN: 'Tercerahkan', CINTA: 'Cinta', PERTANYAAN: 'Pertanyaan',
}

function CommentItem({
  comment, authorId, currentUserId, isReply = false, onReply, onReport,
}: {
  comment: Comment; authorId?: string; currentUserId?: string; isReply?: boolean
  onReply?: (id: string, name: string) => void
  onReport?: (id: string) => void
}) {
  return (
    <div style={{ display: 'flex', gap: 10, padding: isReply ? '8px 0 8px 36px' : '10px 0', borderTop: '0.5px solid var(--border)' }}>
      <Avatar name={comment.user.name} size={28} />
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--ink)' }}>
            {comment.user.name}
            {comment.user.id === authorId && (
              <span style={{ marginLeft: 6, fontSize: 9, padding: '1px 5px', background: 'var(--brick)', color: 'var(--paper-3)', fontFamily: 'var(--font-meta)' }}>
                Penulis
              </span>
            )}
          </span>
          <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-faint)' }}>
            {new Date(comment.createdAt).toLocaleDateString('id-ID')}
          </span>
        </div>
        {comment.reaction && (
          <div style={{ marginTop: 3, fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--brick)' }}>
            {REACTION_LABELS[comment.reaction] ?? comment.reaction}
          </div>
        )}
        {comment.content && (
          <div style={{ marginTop: 3, fontFamily: 'var(--font-body)', fontSize: 13.5, lineHeight: 1.45, color: 'var(--ink-soft)', fontStyle: 'italic' }}>
            "{comment.content}"
          </div>
        )}
        <div style={{ display: 'flex', gap: 12, marginTop: 5 }}>
          {!isReply && onReply && (
            <button
              onClick={() => onReply(comment.id, comment.user.name)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)', letterSpacing: '0.05em', padding: 0 }}
            >
              ↩ Balas
            </button>
          )}
          {onReport && currentUserId && comment.user.id !== currentUserId && (
            <button
              onClick={() => onReport(comment.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-faint)', letterSpacing: '0.04em', padding: 0 }}
            >
              Laporkan
            </button>
          )}
        </div>
        {comment.replies?.map(r => (
          <CommentItem key={r.id} comment={r} authorId={authorId} currentUserId={currentUserId} isReply onReport={onReport} />
        ))}
      </div>
    </div>
  )
}

export function CommentThread({
  comments, authorId, currentUserId, onReply, onReport,
}: {
  comments: Comment[]; authorId?: string; currentUserId?: string
  onReply?: (id: string, name: string) => void
  onReport?: (id: string) => void
}) {
  if (comments.length === 0) {
    return <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--ink-mute)', fontStyle: 'italic', padding: '16px 0' }}>Belum ada komentar.</p>
  }
  return (
    <div>
      {comments.map(c => (
        <CommentItem
          key={c.id}
          comment={c}
          authorId={authorId}
          currentUserId={currentUserId}
          onReply={onReply}
          onReport={onReport}
        />
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Update the CommentThread call in StoryPageClient to pass currentUserId**

In `StoryPageClient.tsx`, update the `<CommentThread .../>` call (already partially updated in Task 6) to also pass `currentUserId`:

```typescript
<CommentThread
  comments={comments}
  authorId={story.author.id ?? ''}
  currentUserId={user?.uid}
  onReply={user ? openStoryReply : undefined}
  onReport={user ? (commentId) => setReportTarget({ type: 'COMMENT', id: commentId }) : undefined}
/>
```

- [ ] **Step 3: Commit**

```bash
git add packages/member-web/src/components/story/CommentThread.tsx packages/member-web/src/app/stories/[id]/StoryPageClient.tsx
git commit -m "feat(member-web): add Laporkan button to comments"
```
