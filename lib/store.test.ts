import { describe, it, expect, vi, beforeEach } from 'vitest'

// In-memory mock for Redis
const mockStore = new Map<string, unknown>()

vi.mock('@upstash/redis', () => ({
  Redis: {
    fromEnv: () => ({
      get: vi.fn(async (key: string) => mockStore.get(key) ?? null),
      set: vi.fn(async (key: string, value: unknown) => { mockStore.set(key, value); return 'OK' }),
    }),
  },
}))

// Must import AFTER vi.mock
import { createSharedCart, getSharedCart, addVote, CartItem } from './store'

beforeEach(() => {
  mockStore.clear()
})

describe('createSharedCart', () => {
  it('returns a string shareId of length 8', async () => {
    const items: CartItem[] = [{ productId: 'p1', quantity: 1 }]
    const id = await createSharedCart(items, 'Alice')
    expect(typeof id).toBe('string')
    expect(id).toHaveLength(8)
  })

  it('returns unique ids for separate calls', async () => {
    const a = await createSharedCart([{ productId: 'p1', quantity: 1 }], 'Alice')
    const b = await createSharedCart([{ productId: 'p2', quantity: 1 }], 'Bob')
    expect(a).not.toBe(b)
  })
})

describe('getSharedCart', () => {
  it('returns undefined for unknown shareId', async () => {
    expect(await getSharedCart('unknown')).toBeUndefined()
  })

  it('returns the cart after creation', async () => {
    const items: CartItem[] = [{ productId: 'p3', quantity: 2 }]
    const id = await createSharedCart(items, 'Varsha')
    const cart = await getSharedCart(id)
    expect(cart?.owner).toBe('Varsha')
    expect(cart?.items).toEqual(items)
    expect(cart?.votes).toEqual([])
  })
})

describe('addVote', () => {
  it('appends a vote to an existing cart', async () => {
    const id = await createSharedCart([{ productId: 'p1', quantity: 1 }], 'Varsha')
    await addVote(id, { voter: 'Friend1', vote: 'up', comment: 'Love it!' })
    const cart = await getSharedCart(id)
    expect(cart?.votes).toHaveLength(1)
    expect(cart?.votes[0].comment).toBe('Love it!')
  })

  it('throws for an unknown shareId', async () => {
    await expect(
      addVote('bad-id', { voter: 'X', vote: 'up', comment: '' })
    ).rejects.toThrow('Cart not found')
  })
})
