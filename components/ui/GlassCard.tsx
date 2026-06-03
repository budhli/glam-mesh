'use client'
import type { ReactNode } from 'react'

interface GlassCardProps {
  children: ReactNode
  className?: string
  animated?: boolean
  deal?: boolean
}

export function GlassCard({ children, className = '', animated = false, deal = false }: GlassCardProps) {
  const borderClass = deal
    ? 'running-border'
    : animated
    ? 'running-border-hover'
    : 'border border-[#e8ddd4]'

  return (
    <div
      className={`bg-white rounded-2xl shadow-[0_2px_16px_rgba(26,18,8,0.07)] ${borderClass} ${className}`}
    >
      {children}
    </div>
  )
}
