'use client'
import { use, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { useAdminEvent, useUpdateEvent, useEventRsvps } from '@/lib/queries/events'
import { useIsMobile } from '@/lib/useIsMobile'
import { Avatar } from '@/components/ui/Avatar'
import { apiClient } from '@/lib/api'

function fieldStyle(extra?: object) {
  return {
    width: '100%', padding: '10px 12px',
    border: '0.5px solid var(--ink)', background: 'var(--paper-3)',
    fontFamily: 'var(--font-body)', fontSize: 15, color: 'var(--ink)',
    outline: 'none', boxSizing: 'border-box' as const,
    ...extra,
  }
}

function labelStyle() {
  return {
    display: 'block', marginBottom: 6, fontFamily: 'var(--font-meta)', fontSize: 10,
    letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'var(--ink-mute)',
  }
}

function EditEventForm({ id }: { id: string }) {
  const router = useRouter()
  const { data: event } = useAdminEvent(id)
  const updateEvent = useUpdateEvent()
  const { data: rsvps = [] } = useEventRsvps(id)
  const isMobile = useIsMobile()
  const [form, setForm] = useState({
    title: '', description: '', location: '',
    startTime: '', maxRsvp: '', posterUrl: '',
  })
  const [uploading, setUploading] = useState(false)
  const initializedRef = useRef(false)

  useEffect(() => {
    if (!event || initializedRef.current) return
    initializedRef.current = true
    setForm({
      title: event.title,
      description: event.description,
      location: event.location ?? '',
      startTime: new Date(event.startTime).toISOString().slice(0, 16),
      maxRsvp: event.maxRsvp ? String(event.maxRsvp) : '',
      posterUrl: event.posterUrl ?? '',
    })
  }, [event])

  function set(key: string, value: string) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function handlePosterUpload(file: File) {
    setUploading(true)
    try {
      const { uploadUrl, publicUrl } = await apiClient<{ uploadUrl: string; publicUrl: string }>(
        '/media/upload-url',
        {
          method: 'POST',
          body: JSON.stringify({ filename: file.name, contentType: file.type }),
        },
      )
      await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } })
      set('posterUrl', publicUrl)
    } catch {
      alert('Gagal mengunggah poster. Silakan coba lagi.')
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      await updateEvent.mutateAsync({
        id,
        data: {
          title: form.title,
          description: form.description,
          location: form.location || undefined,
          startTime: new Date(form.startTime).toISOString(),
          ...(form.maxRsvp ? { maxRsvp: parseInt(form.maxRsvp) } : {}),
          ...(form.posterUrl ? { posterUrl: form.posterUrl } : {}),
        },
      })
      router.push('/events')
    } catch {
      alert('Gagal menyimpan perubahan. Silakan coba lagi.')
    }
  }

  if (!event) {
    return (
      <AdminShell breadcrumb="Pengelolaan · Acara · Sunting">
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
          Memuat…
        </p>
      </AdminShell>
    )
  }

  return (
    <AdminShell breadcrumb={`Pengelolaan · Acara · ${event.title} · Sunting`}>
      <div style={{ maxWidth: 640 }}>
        <div style={{ marginBottom: 24 }}>
          <div className="smallcaps" style={{ marginBottom: 4 }}>Sunting Acara</div>
          <h1 className="masthead" style={{ margin: 0, fontSize: 32 }}>{event.title}</h1>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle()}>Judul</label>
            <input required value={form.title} onChange={e => set('title', e.target.value)} style={fieldStyle()} />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle()}>Deskripsi</label>
            <textarea required rows={4} value={form.description} onChange={e => set('description', e.target.value)} style={fieldStyle({ resize: 'vertical' })} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div>
              <label style={labelStyle()}>Lokasi</label>
              <input value={form.location} onChange={e => set('location', e.target.value)} placeholder="Belum ditentukan..." style={fieldStyle()} />
            </div>
            <div>
              <label style={labelStyle()}>Waktu Mulai</label>
              <input required type="datetime-local" value={form.startTime} onChange={e => set('startTime', e.target.value)} style={fieldStyle()} />
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle()}>Maks. Peminat</label>
            <input type="number" min={1} value={form.maxRsvp} onChange={e => set('maxRsvp', e.target.value)} style={fieldStyle({ width: 160 })} />
          </div>

          <div style={{ marginBottom: 28 }}>
            <label style={labelStyle()}>Poster Acara</label>
            {form.posterUrl && (
              <div style={{ marginBottom: 10 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.posterUrl} alt="Poster" style={{ maxHeight: 160, border: '0.5px solid var(--ink)' }} />
              </div>
            )}
            <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && handlePosterUpload(e.target.files[0])} style={{ fontFamily: 'var(--font-meta)', fontSize: 12 }} />
            {uploading && <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginTop: 6 }}>Mengunggah…</div>}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" disabled={updateEvent.isPending || uploading} style={{
              padding: '10px 24px', background: 'var(--ink)', color: 'var(--paper-3)',
              border: 'none', fontFamily: 'var(--font-meta)', fontSize: 11,
              letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer',
            }}>
              {updateEvent.isPending ? 'Menyimpan…' : 'Simpan Perubahan'}
            </button>
            <button type="button" onClick={() => router.back()} style={{
              padding: '10px 16px', background: 'transparent',
              border: '0.5px solid var(--ink-mute)', fontFamily: 'var(--font-meta)', fontSize: 11,
              letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink-soft)',
            }}>
              Batal
            </button>
          </div>
        </form>
      </div>

      {/* ── Participants ─────────────────────────────────────── */}
      {rsvps.length > 0 && (() => {
        // Tally kecamatan counts
        const kecamatanMap: Record<string, number> = {}
        for (const r of rsvps) {
          const k = r.departureKecamatan ?? r.user.kecamatan ?? 'Tidak diketahui'
          kecamatanMap[k] = (kecamatanMap[k] ?? 0) + 1
        }
        const kecamatanEntries = Object.entries(kecamatanMap).sort((a, b) => b[1] - a[1])

        // Tally books
        const bookMap: Record<string, number> = {}
        for (const r of rsvps) {
          if (r.bookToBring) bookMap[r.bookToBring] = (bookMap[r.bookToBring] ?? 0) + 1
        }
        const bookEntries = Object.entries(bookMap).sort((a, b) => b[1] - a[1])

        return (
          <div style={{ marginTop: 40 }}>
            <hr className="rule" />
            <h2 className="masthead" style={{ margin: '24px 0 4px', fontSize: isMobile ? 22 : 26 }}>
              Peminat ({rsvps.length})
            </h2>
            <p style={{ margin: '0 0 20px', fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-mute)', fontStyle: 'italic' }}>
              Gunakan data ini untuk menentukan lokasi acara dan topik diskusi.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16, marginBottom: 24 }}>
              {/* Asal keberangkatan */}
              <div style={{ background: 'var(--paper-2)', border: '0.5px solid var(--ink)', padding: 16 }}>
                <div className="smallcaps" style={{ fontSize: 9, marginBottom: 12 }}>Asal Keberangkatan</div>
                {kecamatanEntries.map(([kec, count]) => {
                  const pct = Math.round((count / rsvps.length) * 100)
                  return (
                    <div key={kec} style={{ marginBottom: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontFamily: 'var(--font-display)', fontSize: 13 }}>{kec}</span>
                        <span style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>{count} orang · {pct}%</span>
                      </div>
                      <div style={{ height: 4, background: 'var(--border)', borderRadius: 2 }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: 'var(--brick)', borderRadius: 2 }} />
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Buku yang dibawa */}
              <div style={{ background: 'var(--paper-2)', border: '0.5px solid var(--ink)', padding: 16 }}>
                <div className="smallcaps" style={{ fontSize: 9, marginBottom: 12 }}>Buku yang Dibawa</div>
                {bookEntries.length === 0 ? (
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-mute)', fontStyle: 'italic', margin: 0 }}>
                    Belum ada peminat yang mengisi buku.
                  </p>
                ) : bookEntries.map(([book, count]) => (
                  <div key={book} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '6px 0', borderBottom: '0.5px solid var(--border)' }}>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, fontStyle: 'italic', color: 'var(--ink-soft)', flex: 1, paddingRight: 12 }}>
                      &ldquo;{book}&rdquo;
                    </span>
                    <span style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', flexShrink: 0 }}>
                      {count}×
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Full participant list */}
            <div style={{ background: 'var(--paper-2)', border: '0.5px solid var(--ink)' }}>
              <div className="smallcaps" style={{ fontSize: 9, padding: '10px 16px', borderBottom: '0.5px solid var(--ink)', background: 'var(--paper)' }}>
                Daftar Peminat
              </div>
              {rsvps.map((r, i) => (
                <div key={r.id} style={{
                  display: 'flex', gap: 12, padding: '12px 16px', alignItems: 'center',
                  borderBottom: i < rsvps.length - 1 ? '0.5px solid var(--border)' : 'none',
                }}>
                  <Avatar name={r.user.name} size={32} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 14 }}>{r.user.name}</div>
                    <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginTop: 2 }}>
                      Berangkat dari {r.departureKecamatan ?? r.user.kecamatan ?? '—'}
                    </div>
                  </div>
                  {r.bookToBring ? (
                    <div style={{
                      fontFamily: 'var(--font-body)', fontSize: 12, fontStyle: 'italic',
                      color: 'var(--ink-soft)', textAlign: 'right', maxWidth: isMobile ? 120 : 200,
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      &ldquo;{r.bookToBring}&rdquo;
                    </div>
                  ) : (
                    <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-faint)' }}>—</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )
      })()}
    </AdminShell>
  )
}

export default function EditEventClient({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return <AdminGuard><EditEventForm id={id} /></AdminGuard>
}
