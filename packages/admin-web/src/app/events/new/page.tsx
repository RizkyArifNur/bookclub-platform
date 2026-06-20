'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { useCreateEvent } from '@/lib/queries/events'
import { useIsMobile } from '@/lib/useIsMobile'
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

function NewEventForm() {
  const router = useRouter()
  const createEvent = useCreateEvent()
  const isMobile = useIsMobile()
  const [form, setForm] = useState({
    title: '', description: '', location: '',
    startTime: '', maxRsvp: '', posterUrl: '',
  })
  const [uploading, setUploading] = useState(false)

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
      await createEvent.mutateAsync({
        title: form.title,
        description: form.description,
        ...(form.location ? { location: form.location } : {}),
        startTime: new Date(form.startTime).toISOString(),
        ...(form.maxRsvp ? { maxRsvp: parseInt(form.maxRsvp) } : {}),
        ...(form.posterUrl ? { posterUrl: form.posterUrl } : {}),
        status: 'UPCOMING',
      })
      router.push('/events')
    } catch {
      alert('Gagal menyimpan acara. Silakan coba lagi.')
    }
  }

  return (
    <AdminShell breadcrumb="Pengelolaan · Acara · Baru">
      <div style={{ maxWidth: 640 }}>
        <div style={{ marginBottom: 24 }}>
          <div className="smallcaps" style={{ marginBottom: 4 }}>Buat Acara Baru</div>
          <h1 className="masthead" style={{ margin: 0, fontSize: 32 }}>Acara Baru</h1>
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
            <label style={labelStyle()}>Maks. RSVP (kosongkan jika tidak terbatas)</label>
            <input type="number" min={1} value={form.maxRsvp} onChange={e => set('maxRsvp', e.target.value)} style={fieldStyle({ width: 160 })} />
          </div>

          <div style={{ marginBottom: 28 }}>
            <label style={labelStyle()}>Poster Acara</label>
            <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && handlePosterUpload(e.target.files[0])} style={{ fontFamily: 'var(--font-meta)', fontSize: 12 }} />
            {uploading && <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginTop: 6 }}>Mengunggah…</div>}
            {form.posterUrl && (
              <div style={{ marginTop: 10 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.posterUrl} alt="Poster" style={{ maxHeight: 160, border: '0.5px solid var(--ink)' }} />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" disabled={createEvent.isPending || uploading} style={{
              padding: '10px 24px', background: 'var(--ink)', color: 'var(--paper-3)',
              border: 'none', fontFamily: 'var(--font-meta)', fontSize: 11,
              letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer',
            }}>
              {createEvent.isPending ? 'Menyimpan…' : 'Simpan Acara'}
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

export default function NewEventPage() {
  return <AdminGuard><NewEventForm /></AdminGuard>
}
