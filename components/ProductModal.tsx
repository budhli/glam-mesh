'use client'
import { useEffect, useState } from 'react'
import type { Product } from '@/lib/products'
import { useCart } from '@/lib/cart-context'
import { MagneticButton } from '@/components/MagneticButton'

interface ProductModalProps {
  product: Product | null
  onClose: () => void
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const { addItem } = useCart()
  const [selectedShade, setSelectedShade] = useState<string | null>(null)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    setSelectedShade(null)
    setAdded(false)
  }, [product?.id])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  if (!product) return null

  function handleAddToCart() {
    addItem(product!.id)
    setAdded(true)
    setTimeout(onClose, 900)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      {/* Panel */}
      <div
        className="relative z-10 w-full sm:max-w-md mx-4 rounded-t-3xl sm:rounded-3xl overflow-hidden bg-white shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Product image — object-contain so bottles/palettes show in full */}
        <div className="w-full h-64 bg-white flex items-center justify-center p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image}
            alt={product.name}
            className="max-h-full max-w-full object-contain"
          />
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors shadow-sm text-sm font-semibold"
        >
          ×
        </button>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Header */}
          <div>
            <p
              className="text-[10px] uppercase tracking-widest font-semibold"
              style={{ color: '#9a7597', fontFamily: 'var(--font-body)' }}
            >
              {product.brand}
            </p>
            <h2
              className="text-xl font-bold mt-0.5"
              style={{ color: '#1a1208', fontFamily: 'var(--font-display)' }}
            >
              {product.name}
            </h2>
            <p
              className="text-lg font-bold mt-1"
              style={{ color: '#0891B2', fontFamily: 'var(--font-display)' }}
            >
              ${product.price}
            </p>
          </div>

          {/* Description */}
          <p
            className="text-sm leading-relaxed"
            style={{ color: '#6b5b4e', fontFamily: 'var(--font-body)' }}
          >
            {product.description}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5">
            {product.tags.map(tag => (
              <span
                key={tag}
                className="text-[10px] px-2.5 py-0.5 rounded-full border"
                style={{
                  color: '#6b5b4e',
                  borderColor: '#e8ddd4',
                  backgroundColor: '#faf8f4',
                  fontFamily: 'var(--font-body)',
                }}
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Shade pills — text only, no color circles */}
          {product.shades && product.shades.length > 0 && (
            <div>
              <p
                className="text-[10px] uppercase tracking-widest mb-2"
                style={{ color: '#b8a89a', fontFamily: 'var(--font-body)' }}
              >
                Select Shade{selectedShade ? ` — ${selectedShade}` : ''}
              </p>
              <div className="flex flex-wrap gap-2">
                {product.shades.map(shade => (
                  <button
                    key={shade.name}
                    onClick={() => setSelectedShade(shade.name)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium border transition-all"
                    style={{
                      backgroundColor: selectedShade === shade.name ? '#cba8be' : 'transparent',
                      borderColor: selectedShade === shade.name ? '#cba8be' : '#e8ddd4',
                      color: selectedShade === shade.name ? '#ffffff' : '#6b5b4e',
                      fontFamily: 'var(--font-body)',
                    }}
                  >
                    {shade.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Add to Cart */}
          <MagneticButton
            onClick={handleAddToCart}
            fullWidth
            size="lg"
            variant={added ? 'secondary' : 'primary'}
            style={added ? { background: '#F0FDF4', color: '#10B981', border: '1px solid #10B981' } : {}}
          >
            {added ? '✓ Added to Cart' : 'Add to Cart'}
          </MagneticButton>
        </div>
      </div>
    </div>
  )
}
