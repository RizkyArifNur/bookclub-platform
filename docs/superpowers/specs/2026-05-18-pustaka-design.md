# Pustaka — Bookclub Community Platform
## Design Specification

**Date:** 2026-05-18  
**Status:** Approved  
**Language:** Bahasa Indonesia (UI), English (code/schema)

---

## 1. Overview

Pustaka adalah platform komunitas bookclub untuk anggota di Jepara. Dua peran utama: **Member** (mobile-first) dan **Admin** (desktop). Member bisa menulis cerita/puisi, berinteraksi lewat highlight & komentar berlapis, melihat rak buku anggota lain, dan RSVP ke acara kopdar. Admin mengelola konten, anggota, acara, dan melihat peta heatmap sebaran anggota per kecamatan Jepara.

**Visual design:** "Klasik" — literary journal, paper cream (`#f5e9d8`), brick/terracotta (`#8b3a2a`), serif headline, drop cap, hairline rules, fleuron ornament. Semua UI text dalam Bahasa Indonesia. Desain prototype ada di `docs/initial/bookclub-community-platform/project/`.

---

## 2. System Architecture

### 2.1 Monorepo

Bun workspace dengan 3 package:

```
bookclub-platform/
├── packages/
│   ├── backend/        # Bun + Hono + Prisma
│   ├── member-web/     # Next.js 15, static export (CSR)
│   └── admin-web/      # Next.js 15, static export (CSR)
├── docker-compose.yml          # production
├── docker-compose.dev.yml      # dev override (+ MinIO)
├── Makefile
├── package.json                # bun workspace root
└── .env.example
```

### 2.2 Rendering Strategy

**CSR (Client-Side Rendering)** untuk kedua Next.js app:
- `next.config.ts` set `output: 'export'`
- `next build` menghasilkan folder `out/` berisi static HTML/JS/CSS
- Nginx serve langsung sebagai file statis — tidak ada Node.js process saat runtime
- Semua data di-fetch dari browser via React Query ke Hono API

### 2.3 Request Flow (Production)

```
Browser → Cloudflare DNS → VPS:443
                              ↓
                           Nginx
                           ├── pustaka.id/*        → /dist/member/ (static)
                           ├── admin.pustaka.id/*  → /dist/admin/  (static)
                           └── api.pustaka.id/*    → backend:3001  (proxy)
                                                        ↓
                                                    PostgreSQL:5432
```

### 2.4 External Services

| Service | Kegunaan | Alternatif Dev |
|---|---|---|
| Google OAuth 2.0 | Verifikasi Google ID Token | — |
| Cloudflare R2 | File storage (avatar, poster acara) | MinIO di Docker |

---

## 3. Tech Stack

| Layer | Teknologi |
|---|---|
| Backend runtime | Bun |
| Backend framework | Hono |
| ORM | Prisma |
| Database | PostgreSQL 16 |
| Frontend framework | Next.js 15 |
| Frontend state/fetch | React Query (TanStack Query) |
| Styling | Tailwind CSS |
| Language | TypeScript (semua package) |
| Map (admin) | Leaflet.js + OpenStreetMap |
| Auth | Google Sign-In SDK (frontend) + JWT (backend) |
| File storage | Cloudflare R2 (prod) / MinIO (dev) |
| Container | Docker + Docker Compose |
| Reverse proxy | Nginx |
| TLS | Let's Encrypt via Certbot |

---

## 4. Data Model

Semua tabel dikelola Prisma. UUID sebagai primary key kecuali composite PK yang disebutkan.

### 4.1 User & Auth

```prisma
model User {
  id         String     @id @default(uuid())
  googleId   String     @unique
  email      String     @unique
  name       String
  avatarUrl  String?
  bio        String?
  kecamatan  String?                        // kecamatan di Jepara
  role       Role       @default(MEMBER)
  status     UserStatus @default(ACTIVE)
  createdAt  DateTime   @default(now())
  updatedAt  DateTime   @updatedAt
}

enum Role       { MEMBER ADMIN }
enum UserStatus { ACTIVE FROZEN BANNED }

model BookRead {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  title     String
  author    String
  rating    Int                             // 1–5
  year      Int?
  createdAt DateTime @default(now())
}

model UserFollow {
  followerId  String
  followingId String
  createdAt   DateTime @default(now())
  @@id([followerId, followingId])
}
```

### 4.2 Konten

```prisma
model Story {
  id          String      @id @default(uuid())
  authorId    String
  author      User        @relation(fields: [authorId], references: [id])
  title       String
  content     String      @db.Text
  type        StoryType   @default(CERPEN)
  status      StoryStatus @default(DRAFT)
  readMinutes Int         @default(1)
  publishedAt DateTime?
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
}

enum StoryType   { CERPEN PUISI ESAI LAINNYA }
enum StoryStatus { DRAFT PUBLISHED HIDDEN }

model StoryReaction {
  userId    String
  storyId   String
  story     Story    @relation(fields: [storyId], references: [id])
  createdAt DateTime @default(now())
  @@id([userId, storyId])
}

// Saat user membaca story member lain, dicatat di sini
model StoryRead {
  userId    String
  storyId   String
  story     Story    @relation(fields: [storyId], references: [id])
  readAt    DateTime @default(now())
  @@id([userId, storyId])          // upsert saat dibaca ulang
}

model StoryComment {
  id        String              @id @default(uuid())
  storyId   String
  story     Story               @relation(fields: [storyId], references: [id])
  userId    String
  user      User                @relation(fields: [userId], references: [id])
  content   String?             @db.Text    // nullable — bisa reaksi saja
  reaction  StoryCommentReaction?
  parentId  String?                          // untuk nested reply
  parent    StoryComment?       @relation("StoryCommentReplies", fields: [parentId], references: [id])
  createdAt DateTime            @default(now())
}

enum StoryCommentReaction { INDAH MEMBUKA HANGAT MEMBUAT_BERPIKIR PILU }

model Highlight {
  id          String   @id @default(uuid())
  storyId     String
  story       Story    @relation(fields: [storyId], references: [id])
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  startOffset Int
  endOffset   Int
  text        String   @db.Text   // teks asli yang di-highlight, disimpan permanen
  isEdited    Boolean  @default(false)  // true jika author edit bagian ini
  createdAt   DateTime @default(now())
}

model HighlightComment {
  id          String                   @id @default(uuid())
  highlightId String
  highlight   Highlight                @relation(fields: [highlightId], references: [id])
  userId      String
  user        User                     @relation(fields: [userId], references: [id])
  content     String?                  @db.Text
  reaction    HighlightCommentReaction?
  parentId    String?
  parent      HighlightComment?        @relation("HighlightCommentReplies", fields: [parentId], references: [id])
  createdAt   DateTime                 @default(now())
}

enum HighlightCommentReaction { RESONANSI TERCERAHKAN CINTA PERTANYAAN PILU }
```

**Aturan highlight editing:** Saat author `PATCH /stories/:id`, backend membandingkan content lama dan baru. Jika character range `[startOffset, endOffset]` dari suatu `Highlight` berubah kontennya, set `isEdited = true`. Frontend tampilkan banner "Author telah mengedit bagian ini" di atas teks asli yang tersimpan.

### 4.3 Acara

```prisma
model Event {
  id          String      @id @default(uuid())
  createdById String
  createdBy   User        @relation(fields: [createdById], references: [id])
  title       String
  description String      @db.Text
  location    String
  posterUrl   String?
  startTime   DateTime
  maxRsvp     Int?
  status      EventStatus @default(UPCOMING)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
}

enum EventStatus { UPCOMING PAST CANCELLED }

model EventRsvp {
  id                  String   @id @default(uuid())
  eventId             String
  event               Event    @relation(fields: [eventId], references: [id])
  userId              String
  user                User     @relation(fields: [userId], references: [id])
  bookToBring         String?
  departureKecamatan  String?
  createdAt           DateTime @default(now())
  @@unique([eventId, userId])
}
```

### 4.4 Admin & Notifikasi

```prisma
model Report {
  id          String       @id @default(uuid())
  reporterId  String
  reporter    User         @relation(fields: [reporterId], references: [id])
  targetType  ReportTarget
  targetId    String
  reason      String
  status      ReportStatus @default(PENDING)
  createdAt   DateTime     @default(now())
}

enum ReportTarget { STORY COMMENT USER }
enum ReportStatus { PENDING RESOLVED DISMISSED }

model AdminAction {
  id            String      @id @default(uuid())
  adminId       String
  admin         User        @relation(fields: [adminId], references: [id])
  targetUserId  String?
  targetStoryId String?
  action        AdminActionType
  reason        String?
  createdAt     DateTime    @default(now())
  // Immutable audit log — tidak ada update/delete
}

enum AdminActionType { BAN_USER FREEZE_USER ACTIVATE_USER HIDE_STORY SHOW_STORY DELETE_COMMENT }

model Notification {
  id          String           @id @default(uuid())
  userId      String           // penerima
  actorId     String?          // siapa yang memicu
  type        NotificationType
  storyId     String?
  highlightId String?
  eventId     String?
  read        Boolean          @default(false)
  createdAt   DateTime         @default(now())
}

enum NotificationType { COMMENT HIGHLIGHT_COMMENT REACTION FOLLOW NEW_EVENT EVENT_REMINDER }
```

---

## 5. API Endpoints

Base URL: `/api/v1`. JWT required kecuali yang ditandai `[public]`. Admin endpoints require `role === ADMIN`.

### Auth
```
POST   /auth/google          [public]  Google ID token → JWT
POST   /auth/refresh                   Refresh JWT
DELETE /auth/logout
```

### Users
```
GET    /users/me
PATCH  /users/me
GET    /users/:id            [public]
GET    /users/:id/stories    [public]
GET    /users/:id/shelf      [public]  BookRead + StoryRead (buku fisik + cerita dibaca)
GET    /users/:id/followers
POST   /users/:id/follow
DELETE /users/:id/follow
```

### Book Reads
```
GET    /users/me/books
POST   /users/me/books
PATCH  /users/me/books/:id
DELETE /users/me/books/:id
```

### Stories
```
GET    /stories              [public]  Feed (cursor pagination, filter type/status)
POST   /stories
GET    /stories/:id          [public]
PATCH  /stories/:id                   Author only; trigger isEdited check pada highlight
DELETE /stories/:id                   Author only
POST   /stories/:id/publish           Draft → PUBLISHED
POST   /stories/:id/read              Catat StoryRead (skip jika author = reader)
POST   /stories/:id/react             Toggle reaksi ❦
POST   /stories/:id/report
```

### Story Comments
```
GET    /stories/:id/comments          [public]
POST   /stories/:id/comments
DELETE /stories/:id/comments/:cid     Author komentar only
```

### Highlights
```
GET    /stories/:id/highlights        [public]
POST   /stories/:id/highlights
DELETE /stories/:id/highlights/:hid   Owner only
GET    /stories/:id/highlights/:hid/comments
POST   /stories/:id/highlights/:hid/comments
DELETE /stories/:id/highlights/:hid/comments/:cid
```

### Events
```
GET    /events               [public]
GET    /events/:id           [public]
POST   /events/:id/rsvp
DELETE /events/:id/rsvp
GET    /events/:id/rsvps     [ADMIN]
```

### Notifications
```
GET    /notifications
PATCH  /notifications/read-all
PATCH  /notifications/:id/read
```
Frontend polling interval: **30 detik** via React Query `refetchInterval: 30_000`.

### Media
```
POST   /media/upload-url     Return { uploadUrl, publicUrl } — signed URL ke R2/MinIO
```

### Admin
```
GET    /admin/users
GET    /admin/users/:id
PATCH  /admin/users/:id/status        { status: ACTIVE | FROZEN | BANNED }
GET    /admin/stories
PATCH  /admin/stories/:id/status      { status: PUBLISHED | HIDDEN }
GET    /admin/reports
PATCH  /admin/reports/:id             { status: RESOLVED | DISMISSED }
GET    /admin/events
POST   /admin/events
PATCH  /admin/events/:id
DELETE /admin/events/:id
GET    /admin/map            Jumlah anggota per kecamatan untuk heatmap
```

---

## 6. Auth Flow

```
1. User klik "Masuk dengan Google"
2. Google Sign-In SDK → user pilih akun → Google return idToken
3. Frontend POST /api/v1/auth/google { idToken }
4. Backend verifikasi idToken via Google tokeninfo API
5. Cari User by googleId
   → Tidak ada: CREATE User baru (role: MEMBER, status: ACTIVE)
   → Ada, status BANNED: return 403
   → Ada, status FROZEN: login tetap berhasil, JWT issued dengan flag frozen
     Frontend tampilkan banner "Akun kamu sedang dibekukan sementara"
     Endpoint write (POST story, comment, highlight, RSVP) return 403 untuk user FROZEN
     Endpoint read tetap bisa diakses
6. Backend return { accessToken, user: { id, name, role, status } }
7. Frontend simpan accessToken di localStorage
8. Semua request berikutnya: Authorization: Bearer <token>
9. Admin-web: cek role === 'ADMIN' setelah login, redirect ke /login jika bukan
```

JWT payload: `{ sub: userId, role, iat, exp }`. Expiry: 7 hari (refresh via `/auth/refresh`).

---

## 7. Frontend Structure

### Member Web (`packages/member-web`)

| Route | Screen | Auth |
|---|---|---|
| `/` | Home feed (cerita terbaru + featured) | — |
| `/stories/:id` | Story detail + highlight + komentar | — |
| `/stories/:id/highlights` | Daftar semua highlight di cerita | — |
| `/write` | Compose editor | ✓ |
| `/events` | Daftar acara | — |
| `/events/:id` | Detail acara + RSVP | ✓ (RSVP) |
| `/explore` | Search & jelajah | — |
| `/members/:id` | Profil & rak buku anggota | — |
| `/me` | Profil sendiri | ✓ |
| `/me/notifications` | Notifikasi | ✓ |
| `/login` | Google Sign-In + onboarding | — |

### Admin Web (`packages/admin-web`)

| Route | Screen | Auth |
|---|---|---|
| `/` | Dashboard (KPI, aktivitas, acara berikutnya) | ADMIN |
| `/members` | Daftar anggota + filter | ADMIN |
| `/members/:id` | Detail anggota + audit log | ADMIN |
| `/stories` | Antrian moderasi cerita | ADMIN |
| `/stories/:id` | Review cerita yang dilaporkan | ADMIN |
| `/map` | Peta Jepara + heatmap kecamatan | ADMIN |
| `/events` | Daftar acara | ADMIN |
| `/events/new` | Form buat acara | ADMIN |
| `/events/:id/edit` | Form edit acara | ADMIN |

---

## 8. Deployment

### 8.1 Docker Services

**Production (`docker-compose.yml`):**

| Service | Image | Port (internal) | Keterangan |
|---|---|---|---|
| nginx | nginx:alpine | 80, 443 | Serve static files + proxy API |
| backend | custom (Bun) | 3001 | Hono API |
| postgres | postgres:16-alpine | 5432 | Data utama, volume persisten |

**Dev override (`docker-compose.dev.yml`):**

| Service | Image | Port | Keterangan |
|---|---|---|---|
| minio | minio/minio | 9000, 9001 | S3-compatible storage lokal |

### 8.2 Dockerfiles

**`packages/backend/Dockerfile`** — Bun multi-stage, install prod deps, copy source, expose 3001.

**`packages/member-web/Dockerfile`** & **`packages/admin-web/Dockerfile`** — Multi-stage:
- Stage 1 (`builder`): Bun install + `next build` → output `out/`
- Stage 2 (`runner`): `nginx:alpine` serve folder `out/`

### 8.3 Makefile Targets

| Target | Aksi |
|---|---|
| `make dev` | Jalankan semua service + MinIO (dev) |
| `make dev-build` | Rebuild image lalu jalankan |
| `make down` | Stop semua container |
| `make migrate` | `prisma migrate dev` di container backend |
| `make migrate-prod` | `prisma migrate deploy` di VPS |
| `make studio` | Buka Prisma Studio |
| `make build` | Build semua Docker image |
| `make deploy` | Rsync ke VPS + `prod-up` |
| `make prod-up` | Pull image + `up -d --build` + migrate |
| `make logs` | Tail log backend |
| `make ps` | Status container |

### 8.4 Environment Variables

```env
# Backend
DATABASE_URL=postgresql://user:pass@postgres:5432/pustaka
JWT_SECRET=
GOOGLE_CLIENT_ID=

# Storage (S3-compatible)
S3_ENDPOINT=           # https://xxx.r2.cloudflarestorage.com (prod) atau http://minio:9000 (dev)
S3_BUCKET=pustaka-media
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_PUBLIC_URL=         # Public base URL untuk file yang sudah diupload

# Frontend
NEXT_PUBLIC_API_URL=https://api.pustaka.id
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
```

### 8.5 VPS Recommendation

**Hetzner CX22** — 2 vCPU, 4 GB RAM, 40 GB SSD, ~€4.35/bulan.

Estimasi konsumsi RAM untuk 100 concurrent users: Bun+Hono ~100MB · PostgreSQL ~300MB · Nginx ~10MB · OS ~500MB = ~1GB. 4GB memberikan headroom 3× yang nyaman.

Alternatif untuk latency Asia: **Vultr Singapore** — 2 vCPU, 4 GB RAM, ~$24/bulan.

---

## 9. UI Screens

### Member (10 screens, mobile iOS frame)

| No | Nama | Keterangan |
|---|---|---|
| 01 | Login | Masthead Pustaka, hero quote, tombol "Masuk dengan Google" |
| 02 | Profile Setup | Pilih kecamatan, tambah buku yang sudah dibaca (onboarding) |
| 03 | Home Feed | Masthead edisi hari ini, featured story + drop cap, daftar cerita baru |
| 04 | Story Detail | Baca cerita, inline highlight dengan bubble comment count, reaksi ❦ |
| 05a | Compose | Editor tulis cerita/puisi/esai, pilih tipe, preview |
| 05b | Pilih Kalimat | Text selection + popover aksi (Sorot · Komentar · Kutip · Tandai · Bagikan) |
| 05c | Komentar Sorotan | Composer dengan blockquote kalimat yang disorot, pilih reaksi sastra |
| 05d | Diskusi Sorotan | Thread komentar pada satu kalimat, badge "Penulis" untuk author |
| 05e | Komentar Cerita | Composer untuk komentar cerita utuh (tanpa blockquote) |
| 05f | Diskusi Cerita | Thread + tab toggle "Diskusi Cerita (N)" vs "Sorotan Kalimat (N)" |
| 05g | Daftar Sorotan | Semua kalimat yang disorot, filter per bab |
| 06 | Daftar Acara | Upcoming events, countdown, jumlah RSVP |
| 07 | Detail Acara + RSVP | Poster, info, form RSVP (buku dibawa + kecamatan berangkat) |
| 08 | Jelajah | Search bar, trending tags, pilihan kurator, anggota baru sekitar |
| 09 | Rak Anggota | Profil anggota lain, rak buku per tahun dengan rating bintang |
| 10 | Profil Sendiri | Stats, tab cerita/rak/disukai, tombol tulis cerita |
| 10b | Notifikasi | Filter semua/belum dibaca/sorotan/acara/reaksi |

### Admin (8 screens, desktop browser frame)

| No | Nama | Keterangan |
|---|---|---|
| 11 | Dashboard | KPI cards, kegiatan terkini, acara berikutnya, aksi cepat |
| 12 | Daftar Anggota | Tabel dengan filter status, pagination |
| 13 | Detail Anggota | Identitas, riwayat laporan, cerita terbit, audit log, tombol Bekukan/Banned |
| 14 | Antrian Moderasi | Cerita yang dilaporkan, filter status laporan |
| 15 | Review Cerita | Detail cerita + laporan masuk + aksi Hide/Publish |
| 16 | Peta Heatmap | Leaflet.js peta Jepara, 16 kecamatan + Karimunjawa, heatmap kepadatan anggota |
| 17 | Daftar Acara | List upcoming + past events |
| 18 | Form Acara | Buat/edit acara: judul, deskripsi, lokasi, poster upload, waktu, max RSVP |

---

## 10. Design Tokens (Klasik)

```css
--paper:    #f5e9d8   /* background utama */
--paper-2:  #ede0cc   /* card / sidebar */
--paper-3:  #e8d4bb   /* input background */
--ink:      #1f1611   /* teks utama */
--ink-soft: #3d2b1f
--ink-mute: #6b4f3a
--ink-faint:#9c7a62
--brick:    #8b3a2a   /* accent / CTA */
--gold:     #e8c97a   /* highlight khusus */
--border:   rgba(31,22,17,0.12)

--font-display: /* serif display, untuk masthead & judul */
--font-body:    /* serif body, untuk teks cerita */
--font-meta:    /* monospace/sans kecil, untuk metadata & smallcaps */
```

---

## 11. Out of Scope (v1)

- Email notifications
- Real-time push (WebSocket) — polling cukup untuk 100 user
- Mobile admin (admin desktop-only di v1)
- Chapter navigation (multi-part story) — bisa ditambah di v2
- Story version history — highlight dengan `isEdited` flag sudah cukup untuk v1
- Search full-text (PostgreSQL `tsvector`) — bisa ditambah di v2
