import EditStoryClient from './EditStoryClient'

export const dynamic = 'force-static'
// Static export requires at least one param; actual data is fetched client-side at runtime
export function generateStaticParams() { return [{ id: '_' }] }

export default function EditStoryPage({ params }: { params: Promise<{ id: string }> }) {
  return <EditStoryClient params={params} />
}
