import { getSharedCart } from '@/lib/store'
import { getProductById } from '@/lib/products'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ shareId: string }> }
) {
  const { shareId } = await params
  const cart = await getSharedCart(shareId)
  if (!cart) {
    return Response.json({ error: 'Cart not found' }, { status: 404 })
  }
  const items = cart.items.map(item => ({
    ...item,
    product: getProductById(item.productId) ?? null,
  }))
  return Response.json({ ...cart, items })
}
