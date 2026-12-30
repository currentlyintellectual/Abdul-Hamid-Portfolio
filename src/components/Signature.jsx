import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '../lib/scroll'

// "Abdul Hamid", written stroke by stroke in the order a hand would write it.
const STROKES = [
  'M28 236C64 224 108 146 156 42C154 92 156 158 168 198C174 216 190 213 204 198',
  'M64 170C108 154 160 146 214 150',
  'M204 198C226 172 266 92 258 62C250 40 234 72 231 122C228 164 226 196 228 212C238 180 264 160 276 172C292 190 272 214 250 213C238 212 232 204 238 197C258 208 284 202 300 188C312 168 338 154 354 168C340 152 306 170 304 195C304 220 338 214 354 170C366 130 380 82 386 46C374 100 356 170 358 200C360 216 376 214 392 196C400 184 408 170 413 160C408 180 396 212 414 213C430 214 446 182 453 160C449 182 438 212 456 212C468 212 478 202 488 191C512 166 548 92 543 62C536 38 516 72 506 122C497 168 492 212 512 213C528 214 544 200 560 186',
  'M634 82C636 58 668 46 666 74C662 124 636 196 616 220C608 229 598 224 602 214',
  'M752 46C736 98 714 168 708 200C705 218 716 220 728 208',
  'M606 148C640 134 690 146 738 136',
  'M806 170C794 152 758 168 756 196C755 222 790 214 808 170C804 190 794 212 810 213C820 213 828 201 834 190C840 176 846 162 852 160C858 166 848 196 842 213C852 186 870 158 881 162C892 170 874 198 874 213C886 184 902 158 913 162C925 172 902 213 920 213C932 213 940 201 946 190C952 180 958 168 963 160C958 180 946 213 964 213C976 213 986 200 994 190C1004 166 1032 154 1046 168C1032 152 998 170 996 195C996 220 1030 214 1046 170C1058 130 1072 82 1080 46C1066 100 1048 170 1050 200C1052 224 1078 214 1100 190',
  'M548 264C700 236 930 242 1118 212C1040 232 940 248 880 268',
  'M978 130L983 122',
]
const VIEW = { w: 1180, h: 290, slant: 0.16 }

// Sample each stroke once, leaning it forward like quick handwriting.
function sample() {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  return STROKES.map((d, n) => {
    path.setAttribute('d', d)
    const len = path.getTotalLength()
    const count = Math.max(2, Math.ceil(len / 2.2))
    const pts = Array.from({ length: count + 1 }, (_, i) => {
      const p = path.getPointAtLength((len * i) / count)
      return { x: p.x + (210 - p.y) * VIEW.slant, y: p.y }
    })
    // A broad nib at an angle: thick downstrokes, hairline upstrokes, tapered ends.
    let w = 3
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 2)], b = pts[Math.min(count, i + 2)]
      const angle = Math.atan2(b.y - a.y, b.x - a.x)
      const target = 2.2 + 8.8 * Math.pow(Math.abs(Math.sin(angle + 0.7)), 1.6)
      w += (target - w) * 0.22
      const taper = Math.min(1, 0.3 + i / 14, 0.25 + (count - i) / 18)
      p.w = n === STROKES.length - 1 ? 10 : w * taper
    })
    return pts
  })
}

const stamp = () =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date())

export default function Signature() {
  const ref = useRef(null)
  const again = useRef(() => {})
  const [when, setWhen] = useState('')

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = reducedMotion()
    const strokes = sample()
    const total = strokes.reduce((a, s) => a + s.length, 0)
    let raf = 0, started = 0, visible = false, scale = 1
    const mouse = { x: -999, y: -999 }

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      const w = canvas.clientWidth
      if (!w) return
      canvas.width = w * dpr
      canvas.height = ((w * VIEW.h) / VIEW.w) * dpr
      scale = (w / VIEW.w) * dpr
      if (still) draw(total, 0)
    }

    // Draws the first `upto` points of the signature.
    const draw = (upto, time) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      const done = upto >= total
      // once signed, a band of light keeps travelling across the ink
      const glint = done && !still ? ((time * 0.26) % 1.8) * VIEW.w - 200 : -999
      let left = upto, tip = null
      for (const s of strokes) {
        if (left <= 0) break
        const n = Math.min(s.length, Math.floor(left))
        for (let i = 1; i < n; i++) {
          const a = s[i - 1], b = s[i]
          const g = Math.max(0, 1 - Math.abs(b.x - glint) / 110)
          const m = Math.max(0, 1 - Math.hypot(b.x - mouse.x, b.y - mouse.y) / 120)
          const hot = Math.max(g, m)
          ctx.strokeStyle = hot > 0.02 ? `rgb(${242 - hot * 99},${240 - hot * 20},${234 - hot * 9})` : '#f2f0ea'
          ctx.lineWidth = b.w + m * 1.6
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
        }
        if (n < s.length && n > 0) tip = s[n - 1]
        left -= s.length
      }
      if (tip) {
        const g = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 34)
        g.addColorStop(0, 'rgba(255,255,255,0.95)')
        g.addColorStop(0.18, 'rgba(143,220,225,0.7)')
        g.addColorStop(1, 'rgba(139,124,255,0)')
        ctx.fillStyle = g
        ctx.beginPath(); ctx.arc(tip.x, tip.y, 34, 0, 6.3); ctx.fill()
      }
    }

    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      if (!visible || document.hidden) return
      if (!started) return draw(0, 0)
      const t = (now - started) / 1000
      const p = Math.min(1, t / 3.6)
      // the pen speeds up and slows down like a wrist, rather than moving at one rate
      const eased = p * p * (3 - 2 * p)
      draw(Math.floor(total * (p * 0.55 + eased * 0.45)), t - 3.6)
    }

    const begin = () => {
      started = performance.now()
      setWhen(stamp())
    }
    again.current = () => !still && begin()

    let wait
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      // signs when the visitor actually gets to it
      if (e.intersectionRatio > 0.5 && !started && !wait) wait = setTimeout(begin, 350)
    }, { threshold: [0, 0.55, 0.75] })
    const ro = new ResizeObserver(size)
    const move = (e) => {
      const r = canvas.getBoundingClientRect()
      mouse.x = ((e.clientX - r.left) / r.width) * VIEW.w
      mouse.y = ((e.clientY - r.top) / r.height) * VIEW.h
    }
    const leave = () => (mouse.x = -999)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerleave', leave)
    io.observe(canvas)
    ro.observe(canvas)
    size()
    if (still) setWhen(stamp())
    else raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(wait)
      io.disconnect()
      ro.disconnect()
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <figure className="sign">
      <canvas ref={ref} onClick={() => again.current()} data-cursor="Sign again" role="img" aria-label="Signature: Abdul Hamid" />
      <figcaption>
        <span>{when ? `Signed for you · ${when} IST, Pune` : 'Signing…'}</span>
        <button onClick={() => again.current()}>Sign again ↻</button>
      </figcaption>
    </figure>
  )
}
