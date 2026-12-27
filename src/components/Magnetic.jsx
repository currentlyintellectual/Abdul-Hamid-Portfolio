import { useRef } from 'react'
import { gsap, reducedMotion } from '../lib/scroll'

// Pulls its child toward the cursor. No effect on touch devices or with reduced motion.
export default function Magnetic({ children, strength = 0.35, className = '' }) {
  const ref = useRef(null)
  const fine = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

  const move = (e) => {
    if (!fine || reducedMotion()) return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - (r.left + r.width / 2)) * strength
    const y = (e.clientY - (r.top + r.height / 2)) * strength
    gsap.to(ref.current, { x, y, duration: 0.5, ease: 'power3.out', overwrite: 'auto' })
  }
  const leave = () => gsap.to(ref.current, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,.4)', overwrite: 'auto' })

  return (
    <span ref={ref} className={`magnetic ${className}`} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </span>
  )
}
