import { addVote } from '@/lib/store'
import type { Vote } from '@/lib/store'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ shareId: string }> }
) {
  const { shareId } = await params
  const body = await request.json() as Omit<Vote, never>

  if (!body.voter?.trim() || (body.vote !== 'up' && body.vote !== 'down')) {
    return Response.json({ error: 'voter and vote (up|down) are required' }, { status: 400 })
  }

  try {
    await addVote(shareId, {
      voter: body.voter.trim(),
      vote: body.vote,
      comment: body.comment?.trim() ?? '',
    })
    return Response.json({ success: true })
  } catch {
    return Response.json({ error: 'Cart not found' }, { status: 404 })
  }
}
