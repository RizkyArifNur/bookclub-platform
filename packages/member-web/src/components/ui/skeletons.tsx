import { Skeleton } from './Skeleton'

// Mirrors StoryCard.tsx layout
export function StoryCardSkeleton({ index }: { index: number }) {
  return (
    <div style={{ display: 'flex', gap: 12, padding: '12px 0', borderTop: index === 0 ? 'none' : '0.5px solid var(--border)' }}>
      <Skeleton width={28} height={22} />
      <div style={{ flex: 1 }}>
        <Skeleton width="70%" height={17} />
        <Skeleton width="40%" height={11} style={{ marginTop: 8 }} />
        <Skeleton width="55%" height={9.5} style={{ marginTop: 8 }} />
      </div>
    </div>
  )
}

// Mirrors the home page's featured-story block
export function FeaturedStorySkeleton() {
  return (
    <div style={{ padding: '22px 22px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
        <Skeleton width={100} height={10} />
        <Skeleton width={90} height={10} />
      </div>
      <Skeleton width="85%" height={24} style={{ marginBottom: 8 }} />
      <Skeleton width={140} height={10} />
      <Skeleton width={160} height={10} style={{ marginTop: 8 }} />
    </div>
  )
}

// Mirrors the simpler list rows used in /explore
export function StoryListRowSkeleton() {
  return (
    <div style={{ padding: '10px 0', borderBottom: '0.5px solid var(--border)' }}>
      <Skeleton width="65%" height={16} />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
        <Skeleton width={90} height={9} />
        <Skeleton width={50} height={9} />
      </div>
    </div>
  )
}

// Story reader, while the full story is loading
export function StoryDetailSkeleton() {
  return (
    <div style={{ padding: '22px' }}>
      <Skeleton width="80%" height={28} style={{ marginBottom: 10 }} />
      <Skeleton width={160} height={11} style={{ marginBottom: 24 }} />
      {[100, 95, 90, 60, 100, 92, 75].map((w, i) => (
        <Skeleton key={i} width={`${w}%`} height={14} style={{ marginBottom: 10 }} />
      ))}
    </div>
  )
}

// Mirrors profile header on /members/[id] and /me
export function ProfileHeaderSkeleton() {
  return (
    <div style={{ padding: '22px 22px 0', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
      <Skeleton width={56} height={56} borderRadius="50%" />
      <div style={{ flex: 1 }}>
        <Skeleton width="50%" height={22} />
        <Skeleton width={100} height={10} style={{ marginTop: 8 }} />
        <Skeleton width="90%" height={13} style={{ marginTop: 10 }} />
        <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
          <Skeleton width={70} height={9} />
          <Skeleton width={90} height={9} />
        </div>
      </div>
    </div>
  )
}

// Mirrors the bookshelf grid on /members/[id]
export function BookshelfGridSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
      {[0, 1, 2].map((i) => <Skeleton key={i} height={100} />)}
    </div>
  )
}

export function NotificationRowSkeleton() {
  return (
    <div style={{ padding: '12px 0', borderBottom: '0.5px solid var(--border)' }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <div style={{ flex: 1 }}>
          <Skeleton width="75%" height={14} />
          <Skeleton width={120} height={9} style={{ marginTop: 6 }} />
        </div>
      </div>
    </div>
  )
}

export function EventRowSkeleton() {
  return (
    <div style={{ padding: '14px 0', borderBottom: '0.5px solid var(--border)' }}>
      <Skeleton width={120} height={10} style={{ marginBottom: 6 }} />
      <Skeleton width="70%" height={18} style={{ marginBottom: 8 }} />
      <Skeleton width={160} height={10} />
    </div>
  )
}

// Mirrors /events/[id]'s poster + title + description layout
export function EventDetailSkeleton() {
  return (
    <div style={{ padding: '22px' }}>
      <Skeleton height={180} style={{ marginBottom: 20 }} />
      <Skeleton width={140} height={11} style={{ marginBottom: 10 }} />
      <Skeleton width="75%" height={24} style={{ marginBottom: 16 }} />
      <Skeleton width="100%" height={14} style={{ marginBottom: 8 }} />
      <Skeleton width="90%" height={14} style={{ marginBottom: 8 }} />
      <Skeleton width="60%" height={14} />
    </div>
  )
}
