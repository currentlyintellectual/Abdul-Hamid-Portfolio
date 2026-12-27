import { useEffect, useRef, useState } from 'react'
import { gsap, reducedMotion } from '../lib/scroll'

// Dot + trailing ring. Grows over [data-cursor] elements and shows their label. Fine pointers only.
export default function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)
  const [label, setLabel] = useState('')
  const [on, setOn] = useState(false)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || reducedMotion()) return
    setOn(true)
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.1, ease: 'power3' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.1, ease: 'power3' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' })
    const move = (e) => {
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY)
    }
    const over = (e) => {
      const t = e.target.closest?.('[data-cursor]')
      setLabel(t ? t.getAttribute('data-cursor') : '')
      ring.current?.classList.toggle('hot', !!t || !!e.target.closest?.('a,button,input'))
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
    }
  }, [])

  // Always rendered so the refs exist when the effect runs; hidden until a mouse is detected.
  return (
    <div className="cursor" aria-hidden="true" style={{ display: on ? 'block' : 'none' }}>
      <div className="cursor-ring" ref={ring}>
        <span>{label}</span>
      </div>
      <div className="cursor-dot" ref={dot} />
    </div>
  )
}
