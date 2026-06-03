'use client'

import Link from 'next/link'
import { CartPanel } from '@/components/CartPanel'

export default function CartPage() {
  return (
    <main className="min-h-screen antialiased" style={{ backgroundColor: '#faf8f4' }}>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl border-b border-[#e8ddd4] bg-white/90">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link
            href="/shop"
            className="font-mono text-xs font-bold uppercase tracking-widest transition-colors"
            style={{ color: '#6b5b4e' }}
          >
            ← Back to Shop
          </Link>
          <span
            className="font-mono text-lg font-black tracking-tighter"
            style={{ color: '#1a1208', fontFamily: 'var(--font-display)' }}
          >
            Glam Mesh
          </span>
        </div>
      </header>

      {/* Cart content */}
      <div className="max-w-2xl mx-auto px-6 py-10">
        <h1
          className="text-sm font-bold uppercase tracking-widest mb-6"
          style={{ color: '#1a1208', fontFamily: 'var(--font-display)' }}
        >
          Your Cart
        </h1>
        <CartPanel />
      </div>

    </main>
  )
}
