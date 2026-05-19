import MemberDetailClient from './MemberDetailClient'

export const dynamic = 'force-static'
export function generateStaticParams() { return [{ id: '_' }] }

export default function MemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <MemberDetailClient params={params} />
}
