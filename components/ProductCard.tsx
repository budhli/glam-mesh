'use client'
import type { Product } from '@/lib/products'
import { GlassCard } from '@/components/ui/GlassCard'

interface ProductCardProps {
  product: Product
  highlighted?: boolean
  onClick: (product: Product) => void
}

export function ProductCard({ product, highlighted = false, onClick }: ProductCardProps) {
  return (
    <div onClick={() => onClick(product)} className="cursor-pointer group">
      <GlassCard
        animated
        className={`flex flex-col overflow-hidden h-full ${
          highlighted ? 'ring-2 ring-[#c4956a] ring-offset-2 ring-offset-[#faf8f4]' : ''
        }`}
      >
        {/* Product image */}
        <div className="w-full aspect-square overflow-hidden bg-[#f3ede6]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>

        {/* Card content */}
        <div className="p-4 flex flex-col gap-2 flex-1">
          <p
            className="text-[10px] uppercase tracking-widest font-semibold"
            style={{ color: '#c4956a', fontFamily: 'var(--font-body)' }}
          >
            {product.brand}
          </p>
          <h3
            className="text-sm font-bold leading-tight"
            style={{ color: '#1a1208', fontFamily: 'var(--font-display)' }}
          >
            {product.name}
          </h3>
          <p
            className="text-xs leading-relaxed line-clamp-2"
            style={{ color: '#6b5b4e', fontFamily: 'var(--font-body)' }}
          >
            {product.description}
          </p>

          {/* Top 3 tags */}
          <div className="flex flex-wrap gap-1 mt-1">
            {product.tags.slice(0, 3).map(tag => (
              <span
                key={tag}
                className="text-[9px] px-2 py-0.5 rounded-full border"
                style={{
                  color: '#6b5b4e',
                  borderColor: '#e8ddd4',
                  backgroundColor: '#f3ede6',
                  fontFamily: 'var(--font-body)',
                }}
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Price + View */}
          <div className="flex items-center justify-between mt-auto pt-2">
            <span
              className="text-base font-bold"
              style={{ color: '#c4956a', fontFamily: 'var(--font-display)' }}
            >
              ${product.price}
            </span>
            <span
              className="text-[10px] transition-colors"
              style={{ color: '#b8a89a', fontFamily: 'var(--font-body)' }}
            >
              View →
            </span>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
