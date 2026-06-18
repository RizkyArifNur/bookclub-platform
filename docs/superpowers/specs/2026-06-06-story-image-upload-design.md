# Story Image Upload — Design Spec
_Date: 2026-06-06_

## Overview

Allow members to upload one or more images while composing a story. Images are compressed on the frontend before upload, stored in MinIO/S3 under `story-images/`, and inserted inline into the TipTap editor at the cursor position (like Google Docs).

---

## Backend

### 1. `packages/backend/src/lib/s3.ts`

Add `'story-images'` to the `folder` parameter union type:

```ts
export async function getUploadUrl(
  folder: 'avatars' | 'posters' | 'story-images',
  contentType: string
)
```

No other changes to this file.

### 2. `packages/backend/src/routes/media.ts`

Add `'story-images'` to the Zod folder enum:

```ts
folder: z.enum(['avatars', 'posters', 'story-images']),
```

No migration needed (no schema change).

---

## Frontend

### New dependency

`browser-image-compression` — ~30 KB, handles EXIF rotation, quality targeting, off-main-thread via `useWebWorker: true`.

### Compression settings

```ts
{
  maxSizeMB: 2,
  maxWidthOrHeight: 2048,
  useWebWorker: true,
  fileType: 'image/webp',   // convert to WebP for best ratio
  initialQuality: 0.85,
}
```

Output: ≤ 2 MB WebP, max 2048 px on the long edge, ~85% quality. Sharp enough for Retina/AMOLED; smaller than uncompressed JPEG.

### Per-image validation (before compression)

- File must be an image (`file.type.startsWith('image/')`)
- `file.size > 10 * 1024 * 1024` → skip this file, add to error list

### `RichEditor.tsx` — replace `handleImage`

New flow:

1. Open `<input type="file" multiple accept="image/*">` 
2. Collect `Array.from(input.files)`
3. Validate each file (type + 10 MB limit); collect errors for invalid ones
4. Set uploading state (`isUploading = true`) → toolbar button shows `...`, is disabled
5. For each valid file **in parallel**:
   a. Compress with `imageCompression(file, options)`
   b. POST `/media/upload-url` with `{ folder: 'story-images', contentType: 'image/webp' }`
   c. PUT compressed blob to `uploadUrl` with `Content-Type: image/webp`
   d. On success: `editor.chain().focus().setImage({ src: publicUrl }).run()`
   e. On failure: add file name to error list
6. Clear uploading state
7. If any errors: show them in the toolbar error strip (auto-clear after 4 s)

### Upload state UX

- `isUploading` state on the component: `const [isUploading, setIsUploading] = useState(false)`
- Toolbar `🖼` button: disabled + label `⏳` while `isUploading`
- Error strip: `<div>` below toolbar rows, brick colour, smallcaps, lists failed filenames, disappears after 4 s via `setTimeout`

### Error messages (Indonesian)

- Oversized: `"<name> melebihi 10 MB"`
- Non-image: `"<name> bukan gambar"`
- Upload failed: `"<name> gagal diunggah"`

---

## Out of scope

- Image captions / alt text editing
- Inline image resize handles
- Deleting uploaded images from S3 when removed from editor
- GIF animation (GIFs are accepted but compressed to static WebP)
