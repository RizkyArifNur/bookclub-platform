import StoryReviewClient from './StoryReviewClient'

export const dynamic = 'force-static'
export function generateStaticParams() { return [{ id: '_' }] }

export default function StoryReviewPage({ params }: { params: Promise<{ id: string }> }) {
  return <StoryReviewClient params={params} />
}
