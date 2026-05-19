import MemberPageClient from './MemberPageClient'

export const dynamic = 'force-static'
// Static export requires at least one param; actual data is fetched client-side at runtime
export function generateStaticParams() { return [{ id: '_' }] }

export default function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  return <MemberPageClient params={params} />
}
