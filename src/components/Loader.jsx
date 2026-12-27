import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, reducedMotion, lockScroll, unlockScroll } from '../lib/scroll'

// A hand-drawn, wobbling circle that draws itself while the counter climbs, then irises open onto the hero.
const POINTS = 12
function wobblePath(seed, amp) {
  const cx = 160, cy = 160, r = 112
  const pts = Array.from({ length: POINTS }, (_, i) => {
    const a = (i / POINTS) * Math.PI * 2
    const n = Math.sin(seed * 3.1 + i * 1.7) * amp + Math.cos(seed * 1.3 + i * 2.9) * amp * 0.6
    return [cx + Math.cos(a) * (r + n), cy + Math.sin(a) * (r + n)]
  })
  // Catmull-Rom → cubic Bézier, closed. Same command structure every time so GSAP can tween it.
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`
  for (let i = 0; i < POINTS; i++) {
    const p0 = pts[(i - 1 + POINTS) % POINTS], p1 = pts[i], p2 = pts[(i + 1) % POINTS], p3 = pts[(i + 2) % POINTS]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }
  return d + 'Z'
}

const LINES = [
  'Waking up the pixels…',
  'Compiling coffee…',
  'Negotiating with the API…',
  'Teaching buttons to behave…',
  'Almost there. Pinky promise.',
]

export default function Loader({ onReady, onGone }) {
  const root = useRef(null)
  const circle = useRef(null)
  const [count, setCount] = useState(0)
  const [line, setLine] = useState(0)
  const doneRef = useRef(false)
  const ctxRef = useRef(null)

  const finish = () => {
    if (doneRef.current) return
    doneRef.current = true
    sessionStorage.setItem('ah-intro', '1')
    onReady()
    onGone()
  }

  useLayoutEffect(() => {
    if (reducedMotion()) {
      finish()
      return
    }
    lockScroll()
    const el = root.current
    const path = circle.current
    const len = path.getTotalLength()
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })

    const ctx = gsap.context(() => {
      const state = { p: 0 }
      const tl = gsap.timeline()
      tl.to(state, {
        p: 100,
        duration: 2.6,
        ease: 'power1.inOut',
        onUpdate: () => {
          const p = Math.round(state.p)
          setCount(p)
          setLine(Math.min(LINES.length - 1, Math.floor(p / 21)))
          gsap.set(path, { strokeDashoffset: len * (1 - state.p / 100) })
        },
      })
      // The line keeps wobbling the whole time.
      const wob = [wobblePath(1, 7), wobblePath(2, 9), wobblePath(3, 7), wobblePath(4, 9)]
      gsap.set(path, { attr: { d: wob[0] } })
      gsap.to(path, { attr: { d: wob[1] }, duration: 0.45, repeat: -1, yoyo: true, ease: 'sine.inOut' })
      tl.to('.ld-core', { scale: 1.06, duration: 0.3, yoyo: true, repeat: 1, ease: 'power2.out' }, '-=0.2')
      tl.to('.ld-ui', { opacity: 0, y: -16, duration: 0.35, ease: 'power2.in' }, '+=0.15')
      tl.to(el, { clipPath: 'circle(0% at 50% 50%)', duration: 1.05, ease: 'power4.inOut', onStart: () => onReady() }, '-=0.05')
      tl.add(() => {
        doneRef.current = true
        sessionStorage.setItem('ah-intro', '1')
        unlockScroll()
        el.style.display = 'none'
        onGone()
      })
    }, el)
    ctxRef.current = ctx
    return () => {
      ctx.revert()
      unlockScroll()
    }
    // eslint-disable-next-line
  }, [])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && skip()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function skip() {
    ctxRef.current?.revert()
    unlockScroll()
    finish()
    if (root.current) root.current.style.display = 'none'
  }

  return (
    <div className="loader" ref={root} role="status" aria-live="polite" aria-label="Loading portfolio">
      <div className="ld-top ld-ui">
        <span>AH / PERSONAL PORTFOLIO</span>
        <button className="ld-skip" onClick={skip} data-cursor="Skip">
          SKIP INTRO <span aria-hidden="true">↗</span>
        </button>
      </div>
      <div className="ld-stage">
        <svg className="ld-svg" viewBox="0 0 320 320" aria-hidden="true">
          <path ref={circle} className="ld-ring" d={wobblePath(1, 7)} />
        </svg>
        <div className="ld-core">
          AH<span>.</span>
        </div>
      </div>
      <div className="ld-bottom ld-ui">
        <p className="ld-line" key={line}>
          {LINES[line]}
        </p>
        <p className="ld-count" aria-label={`${count} percent`}>
          {String(count).padStart(3, '0')}
          <small>%</small>
        </p>
      </div>
    </div>
  )
}
