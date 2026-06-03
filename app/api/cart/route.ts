import { createSharedCart } from '@/lib/store'
import type { CartItem } from '@/lib/store'

export async function POST(request: Request) {
  const body = await request.json() as { items: CartItem[]; owner: string }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    return Response.json({ error: 'items array is required' }, { status: 400 })
  }
  const shareId = await createSharedCart(body.items, body.owner || 'Anonymous')
  return Response.json({ shareId })
}
