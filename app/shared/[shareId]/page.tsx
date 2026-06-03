'use client'

import { use, useEffect, useState, useCallback } from 'react'
import { VotePanel } from '@/components/VotePanel'
import { SynthesisResult } from '@/components/SynthesisResult'

interface CartItemWithProduct {
  productId: string
  quantity: number
  product: { name: string; icon: string; price: number; description: string } | null
}

interface Vote {
  voter: string
  vote: 'up' | 'down'
  comment: string
}

interface SharedCartData {
  shareId: string
  owner: string
  items: CartItemWithProduct[]
  votes: Vote[]
  createdAt: number
}

export default function SharedCartPage({
  params,
}: {
  params: Promise<{ shareId: string }>
}) {
  const { shareId } = use(params)

  const [cart, setCart] = useState<SharedCartData | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const fetchCart = useCallback(async () => {
    try {
      const res = await fetch(`/api/cart/${shareId}`)
      if (res.status === 404) {
        setNotFound(true)
        return
      }
      const data: SharedCartData = await res.json()
      setCart(data)
    } catch {
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }, [shareId])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  const upvotes = cart?.votes.filter((v) => v.vote === 'up').length ?? 0
  const downvotes = cart?.votes.filter((v) => v.vote === 'down').length ?? 0
  const totalVotes = upvotes + downvotes

  return (
    <main className="min-h-screen antialiased" style={{ backgroundColor: '#faf8f4' }}>
      <div className="max-w-2xl mx-auto px-6 py-16">

        {/* Loading */}
        {loading && (
          <p className="text-sm animate-pulse text-center" style={{ color: '#b8a89a', fontFamily: 'var(--font-body)' }}>
            Loading cart...
          </p>
        )}

        {/* Not found */}
        {!loading && notFound && (
          <div className="text-center">
            <p className="text-4xl mb-4">😕</p>
            <p className="text-sm font-bold" style={{ color: '#1a1208', fontFamily: 'var(--font-body)' }}>
              Cart not found or expired
            </p>
            <p className="text-xs mt-2" style={{ color: '#6b5b4e', fontFamily: 'var(--font-body)' }}>
              This share link may have expired or been removed.
            </p>
          </div>
        )}

        {/* Loaded */}
        {!loading && cart && (
          <div className="flex flex-col gap-8">
            {/* Title */}
            <div className="flex flex-col gap-2 text-center">
              <span
                className="text-[10px] uppercase tracking-widest font-semibold"
                style={{ color: '#c4956a', fontFamily: 'var(--font-body)' }}
              >
                Shared Cart
              </span>
              <h1
                className="text-2xl font-black"
                style={{ color: '#1a1208', fontFamily: 'var(--font-display)' }}
              >
                {cart.owner}&apos;s Cart
              </h1>
              <p className="text-xs" style={{ color: '#b8a89a', fontFamily: 'var(--font-body)' }}>
                {cart.items.length} item{cart.items.length !== 1 ? 's' : ''} · {totalVotes} vote{totalVotes !== 1 ? 's' : ''} so far
              </p>
            </div>

            {/* Vote panel */}
            <VotePanel
              shareId={shareId}
              owner={cart.owner}
              items={cart.items}
              onVoted={fetchCart}
            />

            {/* Synthesis — only show if at least 1 vote */}
            {totalVotes >= 1 && (
              <SynthesisResult
                shareId={shareId}
                upvotes={upvotes}
                downvotes={downvotes}
              />
            )}
          </div>
        )}

      </div>
    </main>
  )
}
