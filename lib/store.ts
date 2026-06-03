import { Redis } from '@upstash/redis'

// In-memory fallback for local dev when Redis env vars aren't configured
const localStore = new Map<string, SharedCart>()

function getRedis(): Redis | null {
  if (!process.env.KV_REST_API_URL || !process.env.KV_REST_API_TOKEN) return null
  try { return Redis.fromEnv() } catch { return null }
}

const redis = getRedis()

export interface CartItem {
  productId: string
  quantity: number
}

export interface Vote {
  voter: string
  vote: 'up' | 'down'
  comment: string
}

export interface SharedCart {
  shareId: string
  owner: string
  items: CartItem[]
  votes: Vote[]
  createdAt: number
}

function generateId(): string {
  return Math.random().toString(36).slice(2, 10)
}

export async function createSharedCart(items: CartItem[], owner: string): Promise<string> {
  const shareId = generateId()
  const cart: SharedCart = { shareId, owner, items, votes: [], createdAt: Date.now() }
  if (redis) {
    await redis.set(`cart:${shareId}`, cart)
  } else {
    localStore.set(shareId, cart)
  }
  return shareId
}

export async function getSharedCart(shareId: string): Promise<SharedCart | undefined> {
  if (redis) {
    const cart = await redis.get<SharedCart>(`cart:${shareId}`)
    return cart ?? undefined
  }
  return localStore.get(shareId)
}

export async function addVote(shareId: string, vote: Vote): Promise<void> {
  const cart = await getSharedCart(shareId)
  if (!cart) throw new Error('Cart not found')
  cart.votes.push(vote)
  if (redis) {
    await redis.set(`cart:${shareId}`, cart)
  } else {
    localStore.set(shareId, cart)
  }
}
