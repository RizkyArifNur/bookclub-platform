import EventDetailClient from './EventDetailClient'

export const dynamic = 'force-static'
// Static export requires at least one param; actual data is fetched client-side at runtime
export function generateStaticParams() { return [{ id: '_' }] }

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <EventDetailClient params={params} />
}
