# Glam Mesh Social Commerce Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a cosmetics e-commerce site where a local AI recommendation agent suggests products, users build a cart, share it with friends for voting/comments, and a synthesis agent produces a final group verdict.

**Architecture:** Three layers — (1) static product catalog with client-side cart state, (2) Claude-powered local agents (recommendation + synthesis) as streaming Next.js API routes with prompt caching for token efficiency, (3) in-memory shared-cart store for friend voting and comments.

**Tech Stack:** Next.js 16 App Router, TypeScript, Tailwind CSS 4, `@anthropic-ai/sdk`, Vitest for unit tests, Web Streams API for streaming agent responses.

---

## File Map

| File | Responsibility |
|------|---------------|
| `lib/products.ts` | Product type, mock catalog (15 items), search + filter helpers |
| `lib/store.ts` | In-memory Map of shared carts + votes; pure functions |
| `lib/agents/recommend.ts` | Claude recommendation agent — takes user profile, streams product suggestions |
| `lib/agents/synthesize.ts` | Claude synthesis agent — takes cart + votes, streams group verdict |
| `app/api/products/route.ts` | GET → returns products JSON |
| `app/api/recommend/route.ts` | POST → streams recommendation from Claude |
| `app/api/cart/route.ts` | POST → creates shared cart, returns shareId |
| `app/api/cart/[shareId]/route.ts` | GET → returns shared cart + votes |
| `app/api/cart/[shareId]/vote/route.ts` | POST → adds vote + comment to shared cart |
| `app/api/synthesize/route.ts` | POST → streams synthesis verdict from Claude |
| `components/ProductCard.tsx` | Product display with add-to-cart button |
| `components/RecommendationChat.tsx` | Chat panel — collects user profile, streams agent reply |
| `components/CartPanel.tsx` | Cart item list + share-cart button |
| `components/VotePanel.tsx` | Friend view — shows cart items, collects vote + comment |
| `components/SynthesisResult.tsx` | Streams and renders the final synthesis verdict |
| `app/page.tsx` | Home: product grid + recommendation panel side-by-side |
| `app/cart/page.tsx` | Cart page with CartPanel + share flow |
| `app/shared/[shareId]/page.tsx` | Friend's shared-cart page: view items + vote |
| `app/results/[shareId]/page.tsx` | Final verdict page: streams synthesis result |
| `lib/cart-context.tsx` | React Context + localStorage for client-side cart state |

---

## Task 1: Dev Setup — Anthropic SDK + Vitest

**Files:**
- Modify: `package.json`
- Create: `vitest.config.ts`

- [ ] **Step 1: Install dependencies**

```bash
npm install @anthropic-ai/sdk
npm install -D vitest
```

- [ ] **Step 2: Create vitest config**

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['**/*.test.ts'],
  },
})
```

- [ ] **Step 3: Add test script to package.json**

In `package.json`, add to `"scripts"`:
```json
"test": "vitest run"
```

- [ ] **Step 4: Add ANTHROPIC_API_KEY to .env.local**

Create `/.env.local`:
```
ANTHROPIC_API_KEY=your_key_here
```

Add `.env.local` to `.gitignore` if not already there.

- [ ] **Step 5: Verify install**

```bash
npx vitest run --reporter=verbose
```

Expected: "No test files found"

- [ ] **Step 6: Commit**

```bash
git add vitest.config.ts package.json package-lock.json
git commit -m "chore: add @anthropic-ai/sdk and vitest"
```

---

## Task 2: Product Catalog

**Files:**
- Create: `lib/products.ts`

- [ ] **Step 1: Create `lib/products.ts`**

```ts
// lib/products.ts
export type Category = 'foundation' | 'lipstick' | 'eyeshadow' | 'blush' | 'mascara' | 'skincare'

export interface Product {
  id: string
  name: string
  brand: string
  category: Category
  price: number
  description: string
  tags: string[]
  icon: string
}

export const PRODUCTS: Product[] = [
  { id: 'p1', name: 'ChromaGlow Velvet Foundation', brand: 'ChromaGlow', category: 'foundation', price: 42, description: 'Full-coverage formula with oxidation-resistant pigments for olive, medium, and deep skin tones.', tags: ['full-coverage', 'olive', 'medium', 'deep', 'oxidation-resistant', 'matte'], icon: '💄' },
  { id: 'p2', name: 'Lumière Skin Tint', brand: 'LumiSkin', category: 'foundation', price: 36, description: 'Sheer to medium buildable tint. Dewy finish. Great for dry and normal skin.', tags: ['sheer', 'dewy', 'dry-skin', 'buildable', 'light', 'medium'], icon: '✨' },
  { id: 'p3', name: 'VelvetRed Lip Color', brand: 'ChromaGlow', category: 'lipstick', price: 22, description: 'Creamy matte lipstick with rich pigment. Lasts up to 8 hours.', tags: ['matte', 'red', 'long-lasting', 'creamy'], icon: '💋' },
  { id: 'p4', name: 'Nude Illusion Lip', brand: 'NudeLab', category: 'lipstick', price: 18, description: 'Satin-finish nude lipstick. Hydrating formula with hyaluronic acid.', tags: ['nude', 'satin', 'hydrating', 'everyday'], icon: '🫦' },
  { id: 'p5', name: 'Smoky Obsidian Palette', brand: 'DarkArts', category: 'eyeshadow', price: 54, description: '12-shade palette: neutrals, smokies, and pops of colour. Highly pigmented, blendable.', tags: ['smoky', 'neutral', 'pigmented', 'night-out', 'blendable'], icon: '🎨' },
  { id: 'p6', name: 'Rose Daydream Palette', brand: 'PetalBeauty', category: 'eyeshadow', price: 48, description: '10 pinks and mauves for a romantic everyday look. Shimmer and matte finishes.', tags: ['pink', 'mauve', 'shimmer', 'matte', 'everyday', 'romantic'], icon: '🌸' },
  { id: 'p7', name: 'Peach Flush Blush', brand: 'ChromaGlow', category: 'blush', price: 28, description: 'Buildable powder blush with a natural peachy flush. Works on all skin tones.', tags: ['peach', 'powder', 'natural', 'buildable', 'all-skin-tones'], icon: '🍑' },
  { id: 'p8', name: 'Berry Stain Blush', brand: 'TintLab', category: 'blush', price: 24, description: 'Liquid blush that gives a just-pinched berry stain. Lightweight and long-lasting.', tags: ['berry', 'liquid', 'stain', 'long-lasting', 'natural'], icon: '🫐' },
  { id: 'p9', name: 'LiftLash Mascara', brand: 'LashBar', category: 'mascara', price: 26, description: 'Lengthening and lifting mascara. Buildable formula. No clumping.', tags: ['lengthening', 'lifting', 'no-clump', 'buildable'], icon: '👁️' },
  { id: 'p10', name: 'Volume Extreme Mascara', brand: 'DarkArts', category: 'mascara', price: 30, description: 'Max-volume mascara for a dramatic lash effect. Waterproof.', tags: ['volume', 'waterproof', 'dramatic', 'bold'], icon: '🖤' },
  { id: 'p11', name: 'Hydra Glow Serum', brand: 'LumiSkin', category: 'skincare', price: 68, description: 'Hyaluronic acid and niacinamide serum. Plumps and brightens in 2 weeks.', tags: ['hydrating', 'brightening', 'serum', 'niacinamide', 'normal-skin', 'dry-skin'], icon: '💧' },
  { id: 'p12', name: 'Oil Control Primer', brand: 'MattePro', category: 'skincare', price: 34, description: 'Pore-minimising primer for oily skin. Keeps makeup in place for 12 hours.', tags: ['primer', 'oily-skin', 'pore-minimising', 'long-lasting', 'matte'], icon: '🛡️' },
  { id: 'p13', name: 'Golden Hour Highlighter', brand: 'ChromaGlow', category: 'blush', price: 32, description: 'Warm gold powder highlighter. Gives a sun-kissed glow. Buildable from subtle to blinding.', tags: ['highlight', 'gold', 'shimmer', 'warm', 'glow', 'buildable'], icon: '✨' },
  { id: 'p14', name: 'Berry Bomb Lip Gloss', brand: 'TintLab', category: 'lipstick', price: 16, description: 'High-shine glossy lip in a rich berry tone. Non-sticky formula.', tags: ['gloss', 'berry', 'shine', 'non-sticky', 'bold'], icon: '💅' },
  { id: 'p15', name: 'SPF50 Daily Moisturiser', brand: 'LumiSkin', category: 'skincare', price: 44, description: 'Lightweight daily moisturiser with broad-spectrum SPF50. No white cast.', tags: ['spf', 'moisturiser', 'daily', 'lightweight', 'no-white-cast', 'all-skin-tones'], icon: '☀️' },
]

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find(p => p.id === id)
}

export function searchProducts(query: string): Product[] {
  const q = query.toLowerCase()
  return PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.brand.toLowerCase().includes(q) ||
    p.tags.some(t => t.includes(q)) ||
    p.description.toLowerCase().includes(q)
  )
}

export function getByCategory(category: Category): Product[] {
  return PRODUCTS.filter(p => p.category === category)
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/products.ts
git commit -m "feat: add mock cosmetics product catalog"
```

---

## Task 3: In-Memory Shared Cart Store

**Files:**
- Create: `lib/store.ts`
- Create: `lib/store.test.ts`

- [ ] **Step 1: Write the failing tests**

```ts
// lib/store.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import {
  createSharedCart,
  getSharedCart,
  addVote,
  CartItem,
} from './store'

beforeEach(() => {
  // reset module-level state between tests
  // store is reset via the clearStore export we will add
  const { clearStore } = require('./store')
  clearStore()
})

describe('createSharedCart', () => {
  it('returns a unique shareId', () => {
    const a = createSharedCart([{ productId: 'p1', quantity: 1 }], 'Alice')
    const b = createSharedCart([{ productId: 'p1', quantity: 1 }], 'Bob')
    expect(a).not.toBe(b)
    expect(a).toHaveLength(8)
  })
})

describe('getSharedCart', () => {
  it('returns undefined for unknown id', () => {
    expect(getSharedCart('nope')).toBeUndefined()
  })

  it('returns the cart after creation', () => {
    const items: CartItem[] = [{ productId: 'p2', quantity: 2 }]
    const id = createSharedCart(items, 'Varsha')
    const cart = getSharedCart(id)
    expect(cart?.owner).toBe('Varsha')
    expect(cart?.items).toEqual(items)
    expect(cart?.votes).toEqual([])
  })
})

describe('addVote', () => {
  it('adds a vote to an existing cart', () => {
    const id = createSharedCart([{ productId: 'p3', quantity: 1 }], 'Varsha')
    addVote(id, { voter: 'Friend1', vote: 'up', comment: 'Love it!' })
    const cart = getSharedCart(id)
    expect(cart?.votes).toHaveLength(1)
    expect(cart?.votes[0].comment).toBe('Love it!')
  })

  it('throws for unknown shareId', () => {
    expect(() =>
      addVote('bad', { voter: 'X', vote: 'up', comment: '' })
    ).toThrow('Cart not found')
  })
})
```

- [ ] **Step 2: Run to verify it fails**

```bash
npx vitest run lib/store.test.ts
```

Expected: FAIL — "Cannot find module './store'"

- [ ] **Step 3: Implement `lib/store.ts`**

```ts
// lib/store.ts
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

const store = new Map<string, SharedCart>()

function generateId(): string {
  return Math.random().toString(36).slice(2, 10)
}

export function createSharedCart(items: CartItem[], owner: string): string {
  const shareId = generateId()
  store.set(shareId, { shareId, owner, items, votes: [], createdAt: Date.now() })
  return shareId
}

export function getSharedCart(shareId: string): SharedCart | undefined {
  return store.get(shareId)
}

export function addVote(shareId: string, vote: Vote): void {
  const cart = store.get(shareId)
  if (!cart) throw new Error('Cart not found')
  cart.votes.push(vote)
}

export function clearStore(): void {
  store.clear()
}
```

- [ ] **Step 4: Run to verify it passes**

```bash
npx vitest run lib/store.test.ts
```

Expected: PASS — 4 tests

- [ ] **Step 5: Commit**

```bash
git add lib/store.ts lib/store.test.ts
git commit -m "feat: add in-memory shared cart store with tests"
```

---

## Task 4: Products API Route

**Files:**
- Create: `app/api/products/route.ts`

- [ ] **Step 1: Create the route**

```ts
// app/api/products/route.ts
import { PRODUCTS } from '@/lib/products'

export async function GET() {
  return Response.json(PRODUCTS)
}
```

- [ ] **Step 2: Verify manually**

Start dev server: `npm run dev`

In a second terminal:
```bash
curl http://localhost:3000/api/products | npx json | head -30
```

Expected: JSON array of 15 products.

- [ ] **Step 3: Commit**

```bash
git add app/api/products/route.ts
git commit -m "feat: add products API route"
```

---

## Task 5: Recommendation Agent

**Files:**
- Create: `lib/agents/recommend.ts`
- Create: `app/api/recommend/route.ts`

- [ ] **Step 1: Create `lib/agents/recommend.ts`**

This agent uses prompt caching on the product catalog to save tokens on repeated calls.

```ts
// lib/agents/recommend.ts
import Anthropic from '@anthropic-ai/sdk'
import { PRODUCTS } from '@/lib/products'

const client = new Anthropic()

const CATALOG_TEXT = PRODUCTS.map(p =>
  `[${p.id}] ${p.name} by ${p.brand} — ${p.category} — $${p.price}\n  ${p.description}\n  Tags: ${p.tags.join(', ')}`
).join('\n\n')

export interface UserProfile {
  skinTone?: string
  skinType?: string
  preferences?: string
  budget?: string
  question: string
}

export async function streamRecommendation(profile: UserProfile): Promise<ReadableStream<Uint8Array>> {
  const stream = await client.messages.stream({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 1024,
    system: [
      {
        type: 'text',
        text: `You are a cosmetics recommendation expert. You have access to the following product catalog:\n\n${CATALOG_TEXT}\n\nWhen recommending, cite product IDs (e.g. [p1]) so the UI can highlight them. Be friendly and concise — 2-4 product suggestions max. Explain why each fits the user.`,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [
      {
        role: 'user',
        content: `Skin tone: ${profile.skinTone || 'not specified'}\nSkin type: ${profile.skinType || 'not specified'}\nPreferences: ${profile.preferences || 'none'}\nBudget: ${profile.budget || 'flexible'}\n\n${profile.question}`,
      },
    ],
  })

  const encoder = new TextEncoder()
  return new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          controller.enqueue(encoder.encode(chunk.delta.text))
        }
      }
      controller.close()
    },
  })
}
```

- [ ] **Step 2: Create `app/api/recommend/route.ts`**

```ts
// app/api/recommend/route.ts
import { streamRecommendation, UserProfile } from '@/lib/agents/recommend'

export async function POST(request: Request) {
  const body = await request.json() as UserProfile

  if (!body.question) {
    return Response.json({ error: 'question is required' }, { status: 400 })
  }

  const stream = await streamRecommendation(body)

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Transfer-Encoding': 'chunked',
    },
  })
}
```

- [ ] **Step 3: Verify manually**

With dev server running:
```bash
curl -X POST http://localhost:3000/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"skinTone":"medium-olive","skinType":"oily","question":"What foundation should I try?"}'
```

Expected: Streaming text response recommending 2-4 products with IDs like [p1].

- [ ] **Step 4: Commit**

```bash
git add lib/agents/recommend.ts app/api/recommend/route.ts
git commit -m "feat: add streaming recommendation agent with prompt caching"
```

---

## Task 6: Cart Share API Routes

**Files:**
- Create: `app/api/cart/route.ts`
- Create: `app/api/cart/[shareId]/route.ts`
- Create: `app/api/cart/[shareId]/vote/route.ts`

- [ ] **Step 1: Create `app/api/cart/route.ts`**

```ts
// app/api/cart/route.ts
import { createSharedCart, CartItem } from '@/lib/store'

export async function POST(request: Request) {
  const body = await request.json() as { items: CartItem[]; owner: string }

  if (!body.items?.length) {
    return Response.json({ error: 'items are required' }, { status: 400 })
  }

  const shareId = createSharedCart(body.items, body.owner || 'Anonymous')
  return Response.json({ shareId })
}
```

- [ ] **Step 2: Create `app/api/cart/[shareId]/route.ts`**

```ts
// app/api/cart/[shareId]/route.ts
import { getSharedCart } from '@/lib/store'
import { getProductById } from '@/lib/products'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ shareId: string }> }
) {
  const { shareId } = await params
  const cart = getSharedCart(shareId)

  if (!cart) {
    return Response.json({ error: 'Cart not found' }, { status: 404 })
  }

  const itemsWithProducts = cart.items.map(item => ({
    ...item,
    product: getProductById(item.productId),
  }))

  return Response.json({ ...cart, items: itemsWithProducts })
}
```

- [ ] **Step 3: Create `app/api/cart/[shareId]/vote/route.ts`**

```ts
// app/api/cart/[shareId]/vote/route.ts
import { addVote } from '@/lib/store'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ shareId: string }> }
) {
  const { shareId } = await params
  const body = await request.json() as { voter: string; vote: 'up' | 'down'; comment: string }

  if (!body.voter || !body.vote) {
    return Response.json({ error: 'voter and vote are required' }, { status: 400 })
  }

  try {
    addVote(shareId, {
      voter: body.voter,
      vote: body.vote,
      comment: body.comment || '',
    })
    return Response.json({ success: true })
  } catch {
    return Response.json({ error: 'Cart not found' }, { status: 404 })
  }
}
```

- [ ] **Step 4: Verify manually**

```bash
# Create a shared cart
curl -X POST http://localhost:3000/api/cart \
  -H "Content-Type: application/json" \
  -d '{"items":[{"productId":"p1","quantity":1}],"owner":"Varsha"}'
# → { "shareId": "abc12345" }

# Fetch it (replace abc12345 with actual shareId)
curl http://localhost:3000/api/cart/abc12345

# Add a vote
curl -X POST http://localhost:3000/api/cart/abc12345/vote \
  -H "Content-Type: application/json" \
  -d '{"voter":"Friend1","vote":"up","comment":"Yes get it!"}'
```

- [ ] **Step 5: Commit**

```bash
git add app/api/cart/
git commit -m "feat: add cart share and voting API routes"
```

---

## Task 7: Cart Context (Client State)

**Files:**
- Create: `lib/cart-context.tsx`

- [ ] **Step 1: Create `lib/cart-context.tsx`**

```tsx
// lib/cart-context.tsx
'use client'
import React, { createContext, useContext, useEffect, useState } from 'react'
import { CartItem } from './store'

interface CartContextValue {
  items: CartItem[]
  addItem: (productId: string) => void
  removeItem: (productId: string) => void
  clearCart: () => void
  totalCount: number
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  useEffect(() => {
    const saved = localStorage.getItem('glam-cart')
    if (saved) setItems(JSON.parse(saved))
  }, [])

  useEffect(() => {
    localStorage.setItem('glam-cart', JSON.stringify(items))
  }, [items])

  function addItem(productId: string) {
    setItems(prev => {
      const existing = prev.find(i => i.productId === productId)
      if (existing) {
        return prev.map(i => i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i)
      }
      return [...prev, { productId, quantity: 1 }]
    })
  }

  function removeItem(productId: string) {
    setItems(prev => prev.filter(i => i.productId !== productId))
  }

  function clearCart() {
    setItems([])
  }

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, clearCart, totalCount: items.reduce((n, i) => n + i.quantity, 0) }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
```

- [ ] **Step 2: Wrap root layout with CartProvider**

Edit `app/layout.tsx` — import CartProvider and wrap `{children}`:

```tsx
// app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'
import { CartProvider } from '@/lib/cart-context'

export const metadata: Metadata = {
  title: 'Glam Mesh',
  description: 'Social cosmetics commerce',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add lib/cart-context.tsx app/layout.tsx
git commit -m "feat: add cart context with localStorage persistence"
```

---

## Task 8: UI Components

**Files:**
- Create: `components/ProductCard.tsx`
- Create: `components/RecommendationChat.tsx`
- Create: `components/CartPanel.tsx`

- [ ] **Step 1: Create `components/ProductCard.tsx`**

```tsx
// components/ProductCard.tsx
'use client'
import { Product } from '@/lib/products'
import { useCart } from '@/lib/cart-context'

interface Props {
  product: Product
  highlighted?: boolean
}

export function ProductCard({ product, highlighted }: Props) {
  const { addItem } = useCart()

  return (
    <div className={`border rounded-xl p-4 flex flex-col gap-2 transition-all ${highlighted ? 'border-pink-500 bg-pink-950/20' : 'border-slate-800 bg-slate-900/40'}`}>
      <span className="text-3xl">{product.icon}</span>
      <div>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">{product.brand}</p>
        <h3 className="text-sm font-bold text-white">{product.name}</h3>
        <p className="text-xs text-slate-400 mt-1">{product.description}</p>
      </div>
      <div className="flex flex-wrap gap-1 mt-1">
        {product.tags.slice(0, 3).map(tag => (
          <span key={tag} className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">{tag}</span>
        ))}
      </div>
      <div className="flex items-center justify-between mt-auto pt-2">
        <span className="text-pink-400 font-bold text-sm">${product.price}</span>
        <button
          onClick={() => addItem(product.id)}
          className="text-[10px] font-bold uppercase tracking-widest bg-pink-600 hover:bg-pink-500 text-white px-3 py-1.5 rounded-lg transition-colors"
        >
          Add to Cart
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `components/RecommendationChat.tsx`**

```tsx
// components/RecommendationChat.tsx
'use client'
import { useState } from 'react'

interface Props {
  onRecommendedIds: (ids: string[]) => void
}

export function RecommendationChat({ onRecommendedIds }: Props) {
  const [skinTone, setSkinTone] = useState('')
  const [skinType, setSkinType] = useState('')
  const [question, setQuestion] = useState('')
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)

  async function ask() {
    if (!question.trim()) return
    setLoading(true)
    setResponse('')

    const res = await fetch('/api/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skinTone, skinType, question }),
    })

    const reader = res.body!.getReader()
    const decoder = new TextDecoder()
    let full = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const text = decoder.decode(value)
      full += text
      setResponse(full)
    }

    // Extract product IDs like [p1], [p3] from the response
    const ids = Array.from(full.matchAll(/\[p(\d+)\]/g)).map(m => `p${m[1]}`)
    onRecommendedIds([...new Set(ids)])
    setLoading(false)
  }

  return (
    <div className="border border-slate-800 rounded-2xl p-5 space-y-4 bg-slate-900/40">
      <h2 className="text-xs font-bold uppercase tracking-widest text-pink-400">AI Recommendation Agent</h2>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-[10px] text-slate-500 uppercase tracking-widest block mb-1">Skin Tone</label>
          <input
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600"
            placeholder="e.g. medium-olive"
            value={skinTone}
            onChange={e => setSkinTone(e.target.value)}
          />
        </div>
        <div>
          <label className="text-[10px] text-slate-500 uppercase tracking-widest block mb-1">Skin Type</label>
          <input
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600"
            placeholder="e.g. oily, dry, combo"
            value={skinType}
            onChange={e => setSkinType(e.target.value)}
          />
        </div>
      </div>
      <div>
        <label className="text-[10px] text-slate-500 uppercase tracking-widest block mb-1">Ask the Agent</label>
        <textarea
          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 resize-none"
          rows={2}
          placeholder="What foundation should I try? What lipstick goes with gold jewellery?"
          value={question}
          onChange={e => setQuestion(e.target.value)}
        />
      </div>
      <button
        onClick={ask}
        disabled={loading || !question.trim()}
        className="w-full py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-pink-600 hover:bg-pink-500 disabled:bg-slate-800 disabled:text-slate-600 text-white transition-colors"
      >
        {loading ? 'Thinking...' : 'Get Recommendations'}
      </button>
      {response && (
        <div className="bg-black/40 rounded-xl p-4 text-xs text-slate-300 font-sans leading-relaxed whitespace-pre-wrap border border-slate-800">
          {response}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Create `components/CartPanel.tsx`**

```tsx
// components/CartPanel.tsx
'use client'
import { useState } from 'react'
import { useCart } from '@/lib/cart-context'
import { PRODUCTS } from '@/lib/products'
import { useRouter } from 'next/navigation'

export function CartPanel() {
  const { items, removeItem, totalCount } = useCart()
  const [ownerName, setOwnerName] = useState('')
  const [sharing, setSharing] = useState(false)
  const [shareLink, setShareLink] = useState<string | null>(null)
  const router = useRouter()

  async function shareCart() {
    if (!items.length) return
    setSharing(true)
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, owner: ownerName || 'Anonymous' }),
    })
    const { shareId } = await res.json()
    const link = `${window.location.origin}/shared/${shareId}`
    setShareLink(link)
    setSharing(false)
  }

  if (!totalCount) {
    return (
      <div className="border border-slate-800 rounded-2xl p-5 bg-slate-900/40 text-center text-slate-600 text-xs">
        Your cart is empty. Add products to share with friends.
      </div>
    )
  }

  const enriched = items.map(i => ({ ...i, product: PRODUCTS.find(p => p.id === i.productId) }))

  return (
    <div className="border border-slate-800 rounded-2xl p-5 space-y-4 bg-slate-900/40">
      <h2 className="text-xs font-bold uppercase tracking-widest text-pink-400">Your Cart ({totalCount})</h2>
      <ul className="space-y-2">
        {enriched.map(({ productId, quantity, product }) => (
          <li key={productId} className="flex items-center justify-between text-xs text-slate-300">
            <span>{product?.icon} {product?.name} × {quantity}</span>
            <button onClick={() => removeItem(productId)} className="text-slate-600 hover:text-red-400 text-[10px]">Remove</button>
          </li>
        ))}
      </ul>
      <div>
        <label className="text-[10px] text-slate-500 uppercase tracking-widest block mb-1">Your Name</label>
        <input
          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600"
          placeholder="e.g. Varsha"
          value={ownerName}
          onChange={e => setOwnerName(e.target.value)}
        />
      </div>
      <button
        onClick={shareCart}
        disabled={sharing}
        className="w-full py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-pink-600 hover:bg-pink-500 disabled:bg-slate-800 text-white transition-colors"
      >
        {sharing ? 'Creating Link...' : 'Share Cart with Friends'}
      </button>
      {shareLink && (
        <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-3 space-y-1">
          <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Share Link Ready</p>
          <p className="text-xs text-slate-300 break-all font-mono">{shareLink}</p>
          <button
            onClick={() => navigator.clipboard.writeText(shareLink)}
            className="text-[10px] text-pink-400 hover:text-pink-300"
          >
            Copy to clipboard
          </button>
          <button
            onClick={() => router.push(shareLink.replace(window.location.origin, ''))}
            className="block text-[10px] text-slate-400 hover:text-white mt-1"
          >
            Preview as friend →
          </button>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add components/
git commit -m "feat: add ProductCard, RecommendationChat, and CartPanel components"
```

---

## Task 9: Home Page

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Replace `app/page.tsx`**

```tsx
// app/page.tsx
'use client'
import { useState } from 'react'
import { PRODUCTS } from '@/lib/products'
import { ProductCard } from '@/components/ProductCard'
import { RecommendationChat } from '@/components/RecommendationChat'
import { CartPanel } from '@/components/CartPanel'
import Link from 'next/link'
import { useCart } from '@/lib/cart-context'

export default function HomePage() {
  const [highlightedIds, setHighlightedIds] = useState<string[]>([])
  const { totalCount } = useCart()

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 font-mono antialiased">
      <header className="border-b border-slate-900 px-8 py-4 flex items-center justify-between">
        <div>
          <p className="text-[10px] text-pink-500 uppercase tracking-widest font-bold">Glam Mesh</p>
          <h1 className="text-lg font-bold text-white">Social Cosmetics Commerce</h1>
        </div>
        <Link href="/cart" className="flex items-center gap-2 bg-pink-950/30 border border-pink-900/50 px-3 py-1.5 rounded-full text-[10px] text-pink-400 font-bold uppercase tracking-widest hover:bg-pink-900/40 transition-colors">
          <span>🛒</span>
          <span>Cart {totalCount > 0 ? `(${totalCount})` : ''}</span>
        </Link>
      </header>

      <div className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {PRODUCTS.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                highlighted={highlightedIds.includes(product.id)}
              />
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <RecommendationChat onRecommendedIds={setHighlightedIds} />
          <CartPanel />
        </div>
      </div>
    </main>
  )
}
```

- [ ] **Step 2: Test in browser**

With dev server running, visit `http://localhost:3000`.

Checklist:
- [ ] Products grid renders (15 cards)
- [ ] Add to Cart button works — cart count appears in header
- [ ] Recommendation chat sends a question and streams a response
- [ ] Recommended products get highlighted with pink border

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat: build home page with product grid and recommendation panel"
```

---

## Task 10: Cart Page

**Files:**
- Create: `app/cart/page.tsx`

- [ ] **Step 1: Create `app/cart/page.tsx`**

```tsx
// app/cart/page.tsx
'use client'
import Link from 'next/link'
import { CartPanel } from '@/components/CartPanel'

export default function CartPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 font-mono antialiased">
      <header className="border-b border-slate-900 px-8 py-4 flex items-center gap-4">
        <Link href="/" className="text-[10px] text-slate-500 hover:text-white uppercase tracking-widest">← Back</Link>
        <div>
          <p className="text-[10px] text-pink-500 uppercase tracking-widest font-bold">Glam Mesh</p>
          <h1 className="text-lg font-bold text-white">Your Cart</h1>
        </div>
      </header>
      <div className="max-w-lg mx-auto p-8">
        <CartPanel />
      </div>
    </main>
  )
}
```

- [ ] **Step 2: Test in browser**

Visit `http://localhost:3000/cart`.

Checklist:
- [ ] Cart items show correctly
- [ ] Remove works
- [ ] Entering a name and clicking "Share Cart" returns a link
- [ ] Copying link works

- [ ] **Step 3: Commit**

```bash
git add app/cart/
git commit -m "feat: add cart page"
```

---

## Task 11: Synthesis Agent

**Files:**
- Create: `lib/agents/synthesize.ts`
- Create: `app/api/synthesize/route.ts`

- [ ] **Step 1: Create `lib/agents/synthesize.ts`**

```ts
// lib/agents/synthesize.ts
import Anthropic from '@anthropic-ai/sdk'
import { SharedCart } from '@/lib/store'
import { getProductById } from '@/lib/products'

const client = new Anthropic()

export async function streamSynthesis(cart: SharedCart): Promise<ReadableStream<Uint8Array>> {
  const itemLines = cart.items.map(item => {
    const p = getProductById(item.productId)
    return `- ${p?.name ?? item.productId} (×${item.quantity}) — $${p?.price ?? '?'}`
  }).join('\n')

  const upvotes = cart.votes.filter(v => v.vote === 'up').length
  const downvotes = cart.votes.filter(v => v.vote === 'down').length
  const comments = cart.votes.map(v => `  ${v.voter} (${v.vote}): "${v.comment}"`).join('\n')

  const prompt = `The user "${cart.owner}" shared this cart with friends for a group opinion before buying.

CART ITEMS:
${itemLines}

FRIEND VOTES: ${upvotes} 👍  ${downvotes} 👎
FRIEND COMMENTS:
${comments || '  (no comments)'}

Please give a synthesis verdict: should they buy it? Summarise the group's sentiment, highlight any standout feedback, and give a clear final recommendation. Be warm and fun — this is a social shopping moment. Keep it under 150 words.`

  const stream = await client.messages.stream({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 512,
    messages: [{ role: 'user', content: prompt }],
  })

  const encoder = new TextEncoder()
  return new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          controller.enqueue(encoder.encode(chunk.delta.text))
        }
      }
      controller.close()
    },
  })
}
```

- [ ] **Step 2: Create `app/api/synthesize/route.ts`**

```ts
// app/api/synthesize/route.ts
import { streamSynthesis } from '@/lib/agents/synthesize'
import { getSharedCart } from '@/lib/store'

export async function POST(request: Request) {
  const { shareId } = await request.json() as { shareId: string }

  const cart = getSharedCart(shareId)
  if (!cart) {
    return Response.json({ error: 'Cart not found' }, { status: 404 })
  }

  const stream = await streamSynthesis(cart)

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Transfer-Encoding': 'chunked',
    },
  })
}
```

- [ ] **Step 3: Verify manually**

```bash
# First create a cart and add a vote (use the shareId from Task 6 step 4, or create new ones)
SHARE_ID=$(curl -s -X POST http://localhost:3000/api/cart \
  -H "Content-Type: application/json" \
  -d '{"items":[{"productId":"p1","quantity":1}],"owner":"Varsha"}' | npx json shareId)

curl -X POST http://localhost:3000/api/cart/$SHARE_ID/vote \
  -H "Content-Type: application/json" \
  -d '{"voter":"Friend1","vote":"up","comment":"Buy it!"}'

curl -X POST http://localhost:3000/api/synthesize \
  -H "Content-Type: application/json" \
  -d "{\"shareId\":\"$SHARE_ID\"}"
```

Expected: Streaming verdict text.

- [ ] **Step 4: Commit**

```bash
git add lib/agents/synthesize.ts app/api/synthesize/route.ts
git commit -m "feat: add streaming synthesis agent"
```

---

## Task 12: Friend Voting Page + Synthesis Result Page

**Files:**
- Create: `components/VotePanel.tsx`
- Create: `components/SynthesisResult.tsx`
- Create: `app/shared/[shareId]/page.tsx`
- Create: `app/results/[shareId]/page.tsx`

- [ ] **Step 1: Create `components/VotePanel.tsx`**

```tsx
// components/VotePanel.tsx
'use client'
import { useState } from 'react'

interface CartItemWithProduct {
  productId: string
  quantity: number
  product?: { name: string; icon: string; price: number; description: string }
}

interface Props {
  shareId: string
  owner: string
  items: CartItemWithProduct[]
  onVoted: () => void
}

export function VotePanel({ shareId, owner, items, onVoted }: Props) {
  const [voterName, setVoterName] = useState('')
  const [vote, setVote] = useState<'up' | 'down' | null>(null)
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function submit() {
    if (!voterName || !vote) return
    setSubmitting(true)
    await fetch(`/api/cart/${shareId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voter: voterName, vote, comment }),
    })
    setSubmitted(true)
    setSubmitting(false)
    onVoted()
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-pink-400 mb-3">{owner}'s Cart</h2>
        <ul className="space-y-3">
          {items.map(({ productId, quantity, product }) => (
            <li key={productId} className="border border-slate-800 rounded-xl p-3 flex items-start gap-3">
              <span className="text-2xl">{product?.icon ?? '📦'}</span>
              <div>
                <p className="text-sm font-bold text-white">{product?.name ?? productId}</p>
                <p className="text-xs text-slate-400">{product?.description}</p>
                <p className="text-pink-400 text-xs font-bold mt-1">${product?.price} × {quantity}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {!submitted ? (
        <div className="border border-slate-800 rounded-2xl p-5 space-y-4 bg-slate-900/40">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Your Opinion</h3>
          <div>
            <label className="text-[10px] text-slate-500 uppercase tracking-widest block mb-1">Your Name</label>
            <input
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600"
              placeholder="e.g. Priya"
              value={voterName}
              onChange={e => setVoterName(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setVote('up')}
              className={`flex-1 py-3 rounded-xl text-sm font-bold border transition-all ${vote === 'up' ? 'bg-emerald-600 border-emerald-500 text-white' : 'border-slate-700 text-slate-400 hover:border-emerald-700'}`}
            >
              👍 Yes, get it!
            </button>
            <button
              onClick={() => setVote('down')}
              className={`flex-1 py-3 rounded-xl text-sm font-bold border transition-all ${vote === 'down' ? 'bg-red-900 border-red-700 text-white' : 'border-slate-700 text-slate-400 hover:border-red-900'}`}
            >
              👎 Skip it
            </button>
          </div>
          <div>
            <label className="text-[10px] text-slate-500 uppercase tracking-widest block mb-1">Comment (optional)</label>
            <textarea
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 resize-none"
              rows={2}
              placeholder="Your thoughts..."
              value={comment}
              onChange={e => setComment(e.target.value)}
            />
          </div>
          <button
            onClick={submit}
            disabled={!voterName || !vote || submitting}
            className="w-full py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-pink-600 hover:bg-pink-500 disabled:bg-slate-800 disabled:text-slate-600 text-white transition-colors"
          >
            {submitting ? 'Submitting...' : 'Submit Vote'}
          </button>
        </div>
      ) : (
        <div className="border border-emerald-500/20 bg-emerald-950/20 rounded-2xl p-5 text-center">
          <p className="text-emerald-400 font-bold text-sm">Vote submitted!</p>
          <p className="text-slate-400 text-xs mt-1">Thanks for helping {owner} decide.</p>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create `components/SynthesisResult.tsx`**

```tsx
// components/SynthesisResult.tsx
'use client'
import { useEffect, useState } from 'react'

interface Props {
  shareId: string
  upvotes: number
  downvotes: number
}

export function SynthesisResult({ shareId, upvotes, downvotes }: Props) {
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)

  async function runSynthesis() {
    setLoading(true)
    setResult('')
    const res = await fetch('/api/synthesize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shareId }),
    })
    const reader = res.body!.getReader()
    const decoder = new TextDecoder()
    let full = ''
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      full += decoder.decode(value)
      setResult(full)
    }
    setLoading(false)
  }

  return (
    <div className="border border-slate-800 rounded-2xl p-5 space-y-4 bg-slate-900/40">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-widest text-pink-400">Group Verdict</h2>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-emerald-400 font-bold">👍 {upvotes}</span>
          <span className="text-red-400 font-bold">👎 {downvotes}</span>
        </div>
      </div>
      {result ? (
        <div className="text-xs text-slate-300 font-sans leading-relaxed whitespace-pre-wrap">{result}</div>
      ) : (
        <button
          onClick={runSynthesis}
          disabled={loading}
          className="w-full py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest bg-pink-600 hover:bg-pink-500 disabled:animate-pulse text-white border border-pink-500 transition-colors"
        >
          {loading ? '🤖 Synthesising...' : '🤖 Run Synthesis Agent'}
        </button>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Create `app/shared/[shareId]/page.tsx`**

```tsx
// app/shared/[shareId]/page.tsx
'use client'
import { use, useEffect, useState } from 'react'
import { VotePanel } from '@/components/VotePanel'
import { SynthesisResult } from '@/components/SynthesisResult'

interface CartData {
  shareId: string
  owner: string
  items: Array<{
    productId: string
    quantity: number
    product?: { name: string; icon: string; price: number; description: string }
  }>
  votes: Array<{ voter: string; vote: 'up' | 'down'; comment: string }>
}

export default function SharedCartPage({ params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = use(params)
  const [cart, setCart] = useState<CartData | null>(null)
  const [notFound, setNotFound] = useState(false)

  async function loadCart() {
    const res = await fetch(`/api/cart/${shareId}`)
    if (!res.ok) { setNotFound(true); return }
    setCart(await res.json())
  }

  useEffect(() => { loadCart() }, [shareId])

  if (notFound) return (
    <main className="min-h-screen bg-slate-950 text-slate-100 font-mono flex items-center justify-center">
      <p className="text-slate-500 text-sm">Cart not found or expired.</p>
    </main>
  )

  if (!cart) return (
    <main className="min-h-screen bg-slate-950 text-slate-100 font-mono flex items-center justify-center">
      <p className="text-slate-500 text-xs animate-pulse">Loading cart...</p>
    </main>
  )

  const upvotes = cart.votes.filter(v => v.vote === 'up').length
  const downvotes = cart.votes.filter(v => v.vote === 'down').length

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 font-mono antialiased">
      <header className="border-b border-slate-900 px-8 py-4">
        <p className="text-[10px] text-pink-500 uppercase tracking-widest font-bold">Glam Mesh</p>
        <h1 className="text-lg font-bold text-white">{cart.owner}'s Shared Cart</h1>
      </header>
      <div className="max-w-lg mx-auto p-8 space-y-6">
        <VotePanel
          shareId={shareId}
          owner={cart.owner}
          items={cart.items}
          onVoted={loadCart}
        />
        {cart.votes.length > 0 && (
          <SynthesisResult shareId={shareId} upvotes={upvotes} downvotes={downvotes} />
        )}
      </div>
    </main>
  )
}
```

- [ ] **Step 4: Test the full flow in browser**

1. Visit `http://localhost:3000`, add products, go to cart
2. Enter your name, click Share Cart → copy the link
3. Open the link in a new tab → you see the friend voting page
4. Enter a friend name, vote up, add a comment → submit
5. After voting, the "Run Synthesis Agent" button appears → click it
6. Synthesis verdict streams in

- [ ] **Step 5: Commit**

```bash
git add components/VotePanel.tsx components/SynthesisResult.tsx app/shared/ app/results/
git commit -m "feat: add friend voting page and synthesis result component"
```

---

## Self-Review

**Spec coverage check:**
- ✅ Cosmetics website with product listing
- ✅ Recommendation agent (local, Claude-powered, streaming)
- ✅ Shopping cart with add/remove
- ✅ Cart sharing (unique link)
- ✅ Friend voting + comments
- ✅ Synthesis agent that puts it all together
- ✅ Token efficiency: prompt caching on product catalog in recommendation agent; Haiku model for both agents

**Type consistency:**
- `CartItem` defined in `lib/store.ts`, imported in `lib/cart-context.tsx` and API routes ✅
- `SharedCart` and `Vote` defined in `lib/store.ts`, used in `lib/agents/synthesize.ts` ✅
- `Product` defined in `lib/products.ts`, used across all components ✅
- `params` awaited as `Promise<{ shareId: string }>` in all dynamic routes ✅

**No placeholders:** All steps contain actual code. ✅
