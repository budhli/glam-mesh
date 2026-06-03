import { streamRecommendation } from '@/lib/agents/recommend'
import type { UserProfile } from '@/lib/agents/recommend'

export async function POST(request: Request) {
  const body = await request.json() as UserProfile
  if (!body.question?.trim()) {
    return Response.json({ error: 'question is required' }, { status: 400 })
  }
  return streamRecommendation(body)
}
