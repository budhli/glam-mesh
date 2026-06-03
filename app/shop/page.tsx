'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PRODUCTS } from '@/lib/products'
import type { Product } from '@/lib/products'
import { ProductCard } from '@/components/ProductCard'
import { ProductModal } from '@/components/ProductModal'
import { RecommendationChat } from '@/components/RecommendationChat'
import { CartPanel } from '@/components/CartPanel'
import { GlassCard } from '@/components/ui/GlassCard'
import { useCart } from '@/lib/cart-context'

export default function ShopPage() {
  const [highlightedIds, setHighlightedIds] = useState<string[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const { totalCount } = useCart()

  return (
    <main className="min-h-screen antialiased" style={{ backgroundColor: '#faf8f4' }}>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl border-b border-[#e8ddd4] bg-white/90">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="font-mono text-lg font-black tracking-tighter"
            style={{
              background: 'linear-gradient(135deg, #9a7597 0%, #b194ac 40%, #cba8be 70%, #ddc4d3 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              fontFamily: 'var(--font-display)',
            }}
          >
            Glam Mesh
          </Link>
          <Link
            href="/cart"
            className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest transition-colors"
            style={{ color: '#6b5b4e' }}
          >
            <span className="text-lg">🛒</span>
            {totalCount > 0 && (
              <span className="bg-[#c4956a] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {totalCount}
              </span>
            )}
            <span>Cart</span>
          </Link>
        </div>
      </header>

      {/* Deals for you — 4 featured cards */}
      <section className="px-6 pt-6">
        <div className="max-w-7xl mx-auto">
          <h2
            className="text-xs font-bold uppercase tracking-widest mb-3"
            style={{ color: '#6b5b4e', fontFamily: 'var(--font-body)' }}
          >
            🔥 Deals for you
          </h2>
          <div className="flex gap-4 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden">
            {PRODUCTS.filter(p => ['p2', 'p6', 'p10', 'p14'].includes(p.id)).map(product => (
              <div
                key={product.id}
                onClick={() => setSelectedProduct(product)}
                className="cursor-pointer flex-shrink-0 w-44"
              >
                <GlassCard deal className="p-3 flex flex-col gap-2 h-full">
                  {/* Product image */}
                  <div className="w-full aspect-square rounded-xl overflow-hidden bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-contain p-2"
                    />
                  </div>
                  {/* Deal badge */}
                  <span
                    className="self-start text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: 'rgba(203,168,190,0.15)', color: '#9a7597', border: '1px solid rgba(203,168,190,0.4)' }}
                  >
                    🔥 Deal
                  </span>
                  <div>
                    <p className="text-[9px] uppercase tracking-widest font-semibold" style={{ color: '#9a7597', fontFamily: 'var(--font-body)' }}>{product.brand}</p>
                    <p className="text-xs font-bold leading-tight mt-0.5 line-clamp-2" style={{ color: '#1a1208', fontFamily: 'var(--font-body)' }}>{product.name}</p>
                  </div>
                  <p className="text-sm font-bold mt-auto" style={{ color: '#9a7597', fontFamily: 'var(--font-display)' }}>${product.price}</p>
                </GlassCard>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Product grid — 2/3 */}
          <section className="lg:col-span-2">
            <div className="flex items-baseline justify-between mb-6">
              <h2 className="font-mono text-xs uppercase tracking-widest" style={{ color: '#c4956a' }}>
                All Products
              </h2>
              {highlightedIds.length > 0 && (
                <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: '#b8a89a' }}>
                  {highlightedIds.length} recommended
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {PRODUCTS.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  highlighted={highlightedIds.includes(product.id)}
                  onClick={setSelectedProduct}
                />
              ))}
            </div>
          </section>

          {/* Sidebar — 1/3 */}
          <aside className="lg:col-span-1 flex flex-col gap-6">
            <div className="lg:sticky lg:top-24 flex flex-col gap-6">
              <RecommendationChat onRecommendedIds={setHighlightedIds} />
              <CartPanel />
            </div>
          </aside>

        </div>
      </div>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </main>
  )
}
