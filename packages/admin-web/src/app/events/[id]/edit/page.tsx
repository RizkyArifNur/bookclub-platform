'use client'
import { use, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { useAdminEvent, useUpdateEvent } from '@/lib/queries/events'
import { apiClient } from '@/lib/api'

export const dynamic = 'force-static'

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
      location: event.location,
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
          location: form.location,
          startTime: new Date(form.startTime).toISOString(),
          maxRsvp: form.maxRsvp ? parseInt(form.maxRsvp) : null,
          posterUrl: form.posterUrl || null,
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div>
              <label style={labelStyle()}>Lokasi</label>
              <input required value={form.location} onChange={e => set('location', e.target.value)} style={fieldStyle()} />
            </div>
            <div>
              <label style={labelStyle()}>Waktu Mulai</label>
              <input required type="datetime-local" value={form.startTime} onChange={e => set('startTime', e.target.value)} style={fieldStyle()} />
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle()}>Maks. RSVP</label>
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
    </AdminShell>
  )
}

export default function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return <AdminGuard><EditEventForm id={id} /></AdminGuard>
}
