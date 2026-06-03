'use client'
import { useEffect } from 'react'

export function CursorEffects() {
  useEffect(() => {
    const cur  = document.getElementById('glam-cur')
    const ring = document.getElementById('glam-ring')
    const spot = document.getElementById('glam-spotlight')
    if (!cur || !ring || !spot) return

    let mx = 0, my = 0, rx = 0, ry = 0

    const onMove = (e: MouseEvent) => {
      mx = e.clientX; my = e.clientY
      cur.style.left = mx + 'px'
      cur.style.top  = my + 'px'
      spot.style.setProperty('--mx', mx + 'px')
      spot.style.setProperty('--my', my + 'px')
    }
    document.addEventListener('mousemove', onMove)

    let rafId: number
    const loop = () => {
      rx += (mx - rx) * 0.1
      ry += (my - ry) * 0.1
      ring.style.left = rx + 'px'
      ring.style.top  = ry + 'px'
      rafId = requestAnimationFrame(loop)
    }
    loop()

    // Cursor grow on interactive elements
    const interactives = document.querySelectorAll<HTMLElement>(
      'button, a, [role="button"], .cursor-pointer, input, textarea, select'
    )
    const addHover = () => document.body.classList.add('cursor-hovering')
    const removeHover = () => document.body.classList.remove('cursor-hovering')
    interactives.forEach(el => {
      el.addEventListener('mouseenter', addHover)
      el.addEventListener('mouseleave', removeHover)
    })

    // Magnetic effect on buttons
    const magnetics = document.querySelectorAll<HTMLElement>('[data-magnetic]')
    const magneticHandlers = new Map<HTMLElement, { move: (e: MouseEvent) => void; leave: () => void }>()
    magnetics.forEach(btn => {
      const move = (e: MouseEvent) => {
        const r = btn.getBoundingClientRect()
        const x = (e.clientX - r.left - r.width  / 2) * 0.35
        const y = (e.clientY - r.top  - r.height / 2) * 0.35
        btn.style.transform = `translate(${x}px, ${y}px)`
        btn.style.transition = 'transform .12s'
      }
      const leave = () => {
        btn.style.transform = ''
        btn.style.transition = 'transform .55s cubic-bezier(.34,1.56,.64,1)'
      }
      btn.addEventListener('mousemove', move)
      btn.addEventListener('mouseleave', leave)
      magneticHandlers.set(btn, { move, leave })
    })

    // Click ripple on buttons
    const buttons = document.querySelectorAll<HTMLButtonElement>('button')
    const rippleHandler = (e: MouseEvent) => {
      const btn = e.currentTarget as HTMLButtonElement
      const r = document.createElement('span')
      r.className = 'glam-ripple'
      const size = Math.max(btn.offsetWidth, btn.offsetHeight) * 2
      const rect = btn.getBoundingClientRect()
      r.style.width  = size + 'px'
      r.style.height = size + 'px'
      r.style.left   = (e.clientX - rect.left - size / 2) + 'px'
      r.style.top    = (e.clientY - rect.top  - size / 2) + 'px'
      btn.style.position = 'relative'
      btn.style.overflow = 'hidden'
      btn.appendChild(r)
      setTimeout(() => r.remove(), 600)
    }
    buttons.forEach(btn => btn.addEventListener('click', rippleHandler as EventListener))

    return () => {
      document.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(rafId)
      interactives.forEach(el => {
        el.removeEventListener('mouseenter', addHover)
        el.removeEventListener('mouseleave', removeHover)
      })
      magnetics.forEach(btn => {
        const h = magneticHandlers.get(btn)
        if (h) {
          btn.removeEventListener('mousemove', h.move)
          btn.removeEventListener('mouseleave', h.leave)
        }
      })
      buttons.forEach(btn => btn.removeEventListener('click', rippleHandler as EventListener))
    }
  }, [])

  return (
    <>
      <div id="glam-cur" />
      <div id="glam-ring" />
      <div id="glam-spotlight" />
    </>
  )
}
