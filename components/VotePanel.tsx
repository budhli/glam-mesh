'use client'

import { useState } from 'react'
import { GlassCard } from '@/components/ui/GlassCard'

interface CartItemWithProduct {
  productId: string
  quantity: number
  product: { name: string; icon: string; price: number; description: string } | null
}

interface VotePanelProps {
  shareId: string
  owner: string
  items: CartItemWithProduct[]
  onVoted: () => void
}

export function VotePanel({ shareId, owner, items, onVoted }: VotePanelProps) {
  const [voterName, setVoterName] = useState('')
  const [selectedVote, setSelectedVote] = useState<'up' | 'down' | null>(null)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedVote) return

    setLoading(true)
    try {
      await fetch(`/api/cart/${shareId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voter: voterName || 'Anonymous',
          vote: selectedVote,
          comment,
        }),
      })
      setSubmitted(true)
      onVoted()
    } catch (err) {
      // silently fail — could show error state if needed
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <GlassCard className="p-8 text-center">
        <p className="text-3xl mb-3">🎉</p>
        <p className="text-sm font-bold" style={{ color: '#1a1208', fontFamily: 'var(--font-body)' }}>Vote submitted!</p>
        <p className="text-xs mt-2" style={{ color: '#6b5b4e', fontFamily: 'var(--font-body)' }}>
          Thanks for helping {owner} decide.
        </p>
      </GlassCard>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        {items.map((item) => (
          <GlassCard key={item.productId} className="p-5 flex items-start gap-4">
            <span className="text-4xl">{item.product?.icon ?? '💄'}</span>
            <div className="flex-1 min-w-0">
              <p
                className="text-sm font-bold"
                style={{ color: '#1a1208', fontFamily: 'var(--font-body)' }}
              >
                {item.product?.name ?? item.productId}
              </p>
              {item.product?.description && (
                <p
                  className="text-xs mt-1 leading-relaxed line-clamp-2"
                  style={{ color: '#6b5b4e', fontFamily: 'var(--font-body)' }}
                >
                  {item.product.description}
                </p>
              )}
              <p
                className="text-xs mt-2"
                style={{ color: '#c4956a', fontFamily: 'var(--font-body)' }}
              >
                ${item.product?.price ?? '?'} × {item.quantity} ={' '}
                ${((item.product?.price ?? 0) * item.quantity).toFixed(2)}
              </p>
            </div>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="p-6">
        <h2
          className="text-sm font-bold uppercase tracking-widest mb-4"
          style={{ color: '#1a1208', fontFamily: 'var(--font-display)' }}
        >
          Cast Your Vote
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Name input */}
          <div className="flex flex-col gap-1">
            <label
              className="text-[10px] uppercase tracking-widest font-semibold"
              style={{ color: '#c4956a', fontFamily: 'var(--font-body)' }}
            >
              Your Name
            </label>
            <input
              type="text"
              value={voterName}
              onChange={(e) => setVoterName(e.target.value)}
              placeholder="Anonymous"
              className="text-xs rounded-xl px-3 py-2 focus:outline-none transition-colors"
              style={{
                color: '#1a1208',
                backgroundColor: '#f3ede6',
                border: '1px solid #e8ddd4',
                fontFamily: 'var(--font-body)',
              }}
            />
          </div>

          {/* Vote buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setSelectedVote('up')}
              className={`flex-1 py-4 rounded-xl text-sm font-bold uppercase tracking-wider transition-all border ${
                selectedVote === 'up'
                  ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                  : 'border-[#e8ddd4] text-[#6b5b4e] hover:bg-[#f3ede6]'
              }`}
              style={{ fontFamily: 'var(--font-body)', backgroundColor: selectedVote === 'up' ? undefined : '#ffffff' }}
            >
              👍 Yes, get it!
            </button>
            <button
              type="button"
              onClick={() => setSelectedVote('down')}
              className={`flex-1 py-4 rounded-xl text-sm font-bold uppercase tracking-wider transition-all border ${
                selectedVote === 'down'
                  ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-500/20'
                  : 'border-[#e8ddd4] text-[#6b5b4e] hover:bg-[#f3ede6]'
              }`}
              style={{ fontFamily: 'var(--font-body)', backgroundColor: selectedVote === 'down' ? undefined : '#ffffff' }}
            >
              👎 Skip it
            </button>
          </div>

          {/* Comment */}
          <div className="flex flex-col gap-1">
            <label
              className="text-[10px] uppercase tracking-widest font-semibold"
              style={{ color: '#c4956a', fontFamily: 'var(--font-body)' }}
            >
              Comment <span style={{ color: '#b8a89a' }}>(optional)</span>
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts..."
              rows={3}
              className="text-xs rounded-xl px-3 py-2 focus:outline-none transition-colors resize-none"
              style={{
                color: '#1a1208',
                backgroundColor: '#f3ede6',
                border: '1px solid #e8ddd4',
                fontFamily: 'var(--font-body)',
              }}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={!selectedVote || loading}
            className={`text-xs font-bold uppercase tracking-widest py-3 rounded-xl transition-all active:scale-[0.99] ${
              !selectedVote || loading
                ? 'cursor-not-allowed opacity-40'
                : 'text-white hover:opacity-90'
            }`}
            style={{
              backgroundColor: !selectedVote || loading ? '#e8ddd4' : '#c4956a',
              color: !selectedVote || loading ? '#b8a89a' : '#ffffff',
              fontFamily: 'var(--font-body)',
            }}
          >
            {loading ? 'Submitting...' : 'Submit Vote'}
          </button>
        </form>
      </GlassCard>
    </div>
  )
}
