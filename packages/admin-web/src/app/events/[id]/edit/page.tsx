import EditEventClient from './EditEventClient'

export const dynamic = 'force-static'
export function generateStaticParams() { return [{ id: '_' }] }

export default function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  return <EditEventClient params={params} />
}
