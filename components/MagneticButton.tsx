'use client'
import { useRef, type ReactNode, type CSSProperties } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

interface Props {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  variant?: Variant
  size?: 'sm' | 'md' | 'lg'
  className?: string
  style?: CSSProperties
  type?: 'button' | 'submit'
  fullWidth?: boolean
}

const VARIANT_STYLES: Record<Variant, CSSProperties> = {
  primary: {
    background: 'linear-gradient(135deg, #9a7597 0%, #cba8be 55%, #ddc4d3 100%)',
    boxShadow: '0 4px 14px rgba(203,168,190,0.4)',
    color: '#fff',
    border: 'none',
  },
  secondary: {
    background: '#fdf5fb',
    color: '#9a7597',
    border: '1px solid rgba(203,168,190,0.35)',
    boxShadow: 'none',
  },
  ghost: {
    background: 'transparent',
    color: '#6b5b4e',
    border: '1.5px solid #e8ddd4',
    boxShadow: 'none',
  },
  danger: {
    background: 'linear-gradient(135deg,#dc2626,#ef4444)',
    boxShadow: '0 4px 14px rgba(239,68,68,0.35)',
    color: '#fff',
    border: 'none',
  },
}

const SIZE_CLASSES: Record<string, string> = {
  sm: 'px-4 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-sm',
}

export function MagneticButton({
  children,
  onClick,
  disabled,
  variant = 'primary',
  size = 'md',
  className = '',
  style,
  type = 'button',
  fullWidth,
}: Props) {
  const ref = useRef<HTMLButtonElement>(null)

  function onMouseMove(e: React.MouseEvent<HTMLButtonElement>) {
    const btn = ref.current
    if (!btn || disabled) return
    const r = btn.getBoundingClientRect()
    const x = (e.clientX - r.left - r.width  / 2) * 0.38
    const y = (e.clientY - r.top  - r.height / 2) * 0.38
    btn.style.transform = `translate(${x}px,${y}px)`
    btn.style.transition = 'transform .1s'
  }

  function onMouseLeave() {
    const btn = ref.current
    if (!btn) return
    btn.style.transform = ''
    btn.style.transition = 'transform .55s cubic-bezier(.34,1.56,.64,1)'
  }

  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    const btn = ref.current
    if (!btn || disabled) return
    const ripple = document.createElement('span')
    ripple.className = 'glam-ripple'
    const size = Math.max(btn.offsetWidth, btn.offsetHeight) * 2
    const rect = btn.getBoundingClientRect()
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-rect.left-size/2}px;top:${e.clientY-rect.top-size/2}px;`
    btn.appendChild(ripple)
    setTimeout(() => ripple.remove(), 600)
    onClick?.()
  }

  const hoverStyle = variant === 'primary'
    ? { '--btn-hover-bg': 'linear-gradient(135deg,#0E7490,#0891B2 55%,#06B6D4)' }
    : {}

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onClick={handleClick}
      className={`
        relative overflow-hidden inline-flex items-center justify-center gap-2
        rounded-xl font-semibold tracking-wide select-none
        transition-[box-shadow,opacity] duration-200
        disabled:opacity-40 disabled:pointer-events-none
        ${SIZE_CLASSES[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      style={{
        ...VARIANT_STYLES[variant],
        fontFamily: 'var(--font-body)',
        cursor: 'none',
        ...style,
        ...hoverStyle,
      }}
    >
      {children}
    </button>
  )
}
