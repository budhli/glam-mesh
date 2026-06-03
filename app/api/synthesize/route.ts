import { streamSynthesis } from '@/lib/agents/synthesize'
import { getSharedCart } from '@/lib/store'

export async function POST(request: Request) {
  const { shareId } = await request.json() as { shareId: string }
  if (!shareId) {
    return Response.json({ error: 'shareId is required' }, { status: 400 })
  }
  const cart = await getSharedCart(shareId)
  if (!cart) {
    return Response.json({ error: 'Cart not found' }, { status: 404 })
  }
  return streamSynthesis(cart)
}
