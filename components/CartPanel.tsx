'use client'

import { useState } from 'react'
import { GlassCard } from '@/components/ui/GlassCard'
import { MagneticButton } from '@/components/MagneticButton'
import { useCart } from '@/lib/cart-context'
import { PRODUCTS } from '@/lib/products'

export function CartPanel() {
  const { items, removeItem, totalCount } = useCart()
  const [ownerName, setOwnerName] = useState('')
  const [shareLink, setShareLink] = useState('')
  const [copied, setCopied] = useState(false)

  if (totalCount === 0) {
    return (
      <GlassCard className="p-8 text-center">
        <p className="text-sm" style={{ color: '#6b5b4e', fontFamily: 'var(--font-body)' }}>Your cart is empty</p>
        <p className="text-xs mt-2" style={{ color: '#b8a89a', fontFamily: 'var(--font-body)' }}>Add some products to get started</p>
      </GlassCard>
    )
  }

  async function handleShare() {
    // Open the window immediately — must happen synchronously during user gesture
    // or the browser blocks it as a popup
    const waWindow = window.open('', '_blank')

    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, owner: ownerName || 'Anonymous' }),
    })
    const { shareId } = await res.json()

    const shareUrl = `${window.location.origin}/shared/${shareId}`

    const itemList = items
      .map((i) => {
        const p = PRODUCTS.find((p) => p.id === i.productId)
        return `• ${p?.name ?? i.productId} ×${i.quantity} ($${p?.price ?? '?'})`
      })
      .join('\n')

    const text = `👋 Hey! ${ownerName || 'Someone'} wants your opinion on their Glam Mesh cart 💄\n\n${itemList}\n\n✨ Vote and share your opinion here:\n${shareUrl}`

    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`

    if (waWindow) {
      waWindow.location.href = waUrl
    } else {
      // Fallback if popup was still blocked
      window.location.href = waUrl
    }

    setShareLink(shareUrl)
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(shareLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <GlassCard className="p-6 flex flex-col gap-4">
      <h2
        className="text-sm font-bold uppercase tracking-widest"
        style={{ color: '#1a1208', fontFamily: 'var(--font-display)' }}
      >
        Your Cart{' '}
        <span style={{ color: '#c4956a' }}>({totalCount})</span>
      </h2>

      {/* Cart items */}
      <div className="flex flex-col gap-2">
        {items.map((item) => {
          const product = PRODUCTS.find((p) => p.id === item.productId)
          return (
            <div
              key={item.productId}
              className="flex items-center gap-3 rounded-xl px-4 py-3"
              style={{ backgroundColor: '#fdf5fb', border: '1px solid rgba(203,168,190,0.3)' }}
            >
              <span className="text-2xl">{product?.icon ?? '💄'}</span>
              <div className="flex-1 min-w-0">
                <p
                  className="text-xs font-bold truncate"
                  style={{ color: '#1a1208', fontFamily: 'var(--font-body)' }}
                >
                  {product?.name ?? item.productId}
                </p>
                <p className="text-[11px]" style={{ color: '#c4956a', fontFamily: 'var(--font-body)' }}>
                  ×{item.quantity} · ${(product?.price ?? 0) * item.quantity}
                </p>
              </div>
              <button
                onClick={() => removeItem(item.productId)}
                className="text-[10px] transition-colors px-2 py-1 rounded-lg"
                style={{ color: '#b8a89a', fontFamily: 'var(--font-body)' }}
              >
                Remove
              </button>
            </div>
          )
        })}
      </div>

      {/* Owner name input */}
      <div className="flex flex-col gap-1">
        <label
          className="text-[10px] uppercase tracking-widest font-semibold"
          style={{ color: '#c4956a', fontFamily: 'var(--font-body)' }}
        >
          Your Name
        </label>
        <input
          type="text"
          value={ownerName}
          onChange={(e) => setOwnerName(e.target.value)}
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

      {/* Share button */}
      <MagneticButton onClick={handleShare} fullWidth size="lg">
        Share via WhatsApp 💬
      </MagneticButton>

      {/* Share link fallback */}
      {shareLink && (
        <div
          className="flex flex-col gap-2 rounded-xl p-4"
          style={{ backgroundColor: '#f3ede6', border: '1px solid #e8ddd4' }}
        >
          <p
            className="text-[10px] uppercase tracking-widest font-semibold"
            style={{ color: '#c4956a', fontFamily: 'var(--font-body)' }}
          >
            Share Link
          </p>
          <p className="text-xs break-all" style={{ color: '#6b5b4e', fontFamily: 'var(--font-body)' }}>{shareLink}</p>
          <MagneticButton onClick={handleCopy} variant="secondary" size="sm">
            {copied ? '✓ Copied!' : 'Copy link'}
          </MagneticButton>
        </div>
      )}
    </GlassCard>
  )
}
