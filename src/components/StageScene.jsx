import { useEffect, useRef } from 'react'
import { reducedMotion } from '../lib/scroll'
import { watchNotes } from '../lib/wall'

// The house: a rim-lit audience, phone lights and camera flashes below the stage. Ringed lights are wall notes.
const HOST = { id: 'host', name: 'Abdul Hamid', message: 'Welcome to the front row. Leave a note on the wall and you’ll join the crowd.' }
const ROWS = [
  { size: 0.017, at: 0.24, body: '#19191d', rim: 'rgba(210,228,245,0.5)', gap: 3.7, blur: 0.6 },
  { size: 0.027, at: 0.47, body: '#101013', rim: 'rgba(196,205,240,0.4)', gap: 4.1, blur: 0 },
  { size: 0.042, at: 0.74, body: '#070709', rim: 'rgba(165,150,245,0.34)', gap: 4.6, blur: 1.4 },
]
const rand = (a, b) => a + Math.random() * (b - a)

const sheet = (w, h, dpr) => {
  const c = document.createElement('canvas')
  c.width = Math.ceil(w * dpr)
  c.height = Math.ceil(h * dpr)
  const x = c.getContext('2d')
  x.scale(dpr, dpr)
  return [c, x]
}

// One silhouette: drawn once in the rim colour, then again in shadow slightly lower, leaving a thin lit edge.
function person(r, row, style, dpr) {
  const w = r * 6.4, h = r * 9
  const [c, x] = sheet(w, h, dpr)
  const cx = w / 2, hy = r * 1.8
  const lean = rand(-0.08, 0.08), sw = rand(1.9, 2.45)
  const shape = (dy) => {
    x.beginPath()
    x.ellipse(cx + lean * r, hy + dy, r * rand(0.86, 0.87), r * 1.1, lean, 0, 6.3)
    x.fill()
    x.beginPath()
    x.moveTo(cx - r * sw, h)
    x.bezierCurveTo(cx - r * sw, hy + r * 2.6 + dy, cx - r * 1.4, hy + r * 1.7 + dy, cx - r * 0.42, hy + r * 1.35 + dy)
    x.lineTo(cx - r * 0.4, hy + r * 0.7 + dy)
    x.lineTo(cx + r * 0.4, hy + r * 0.7 + dy)
    x.lineTo(cx + r * 0.42, hy + r * 1.35 + dy)
    x.bezierCurveTo(cx + r * 1.4, hy + r * 1.7 + dy, cx + r * sw, hy + r * 2.6 + dy, cx + r * sw, h)
    x.fill()
    if (style === 1) { x.beginPath(); x.arc(cx + lean * r, hy - r * 1.05 + dy, r * 0.42, 0, 6.3); x.fill() }
    if (style === 2) {
      x.beginPath()
      x.moveTo(cx - r * 0.95, hy - r * 0.2 + dy)
      x.bezierCurveTo(cx - r, hy - r * 1.55 + dy, cx + r, hy - r * 1.55 + dy, cx + r * 0.95, hy - r * 0.2 + dy)
      x.bezierCurveTo(cx + r * 1.2, hy + r * 1.2 + dy, cx + r * 1.35, hy + r * 1.8 + dy, cx + r * 0.3, hy + r * 1.6 + dy)
      x.lineTo(cx - r * 0.3, hy + r * 1.6 + dy)
      x.bezierCurveTo(cx - r * 1.35, hy + r * 1.8 + dy, cx - r * 1.2, hy + r * 1.2 + dy, cx - r * 0.95, hy - r * 0.2 + dy)
      x.fill()
    }
  }
  if (row.blur) x.filter = `blur(${row.blur}px)`
  x.fillStyle = row.rim
  shape(0)
  x.fillStyle = row.body
  shape(Math.max(1, r * 0.09))
  return c
}

// A raised arm with a phone, kept separate so it can lift behind its owner.
function arm(r, row, side, dpr) {
  const [c, x] = sheet(r * 4, r * 6, dpr)
  if (side < 0) { x.translate(r * 4, 0); x.scale(-1, 1) }
  x.lineCap = 'round'
  const limb = (dy, color) => {
    x.strokeStyle = color
    x.lineWidth = r * 0.6
    x.beginPath(); x.moveTo(r * 0.5, r * 6); x.quadraticCurveTo(r * 1.9, r * 4.4 + dy, r * 2.3, r * 1.7 + dy); x.stroke()
  }
  limb(0, row.rim)
  limb(1.2, row.body)
  x.fillStyle = row.body
  x.beginPath(); x.roundRect(r * 1.95, r * 0.35, r * 0.75, r * 1.35, r * 0.14); x.fill()
  x.fillStyle = 'rgba(190,225,255,0.4)'
  x.fillRect(r * 2.03, r * 0.45, r * 0.59, r * 1.1)
  return c
}

function glow(rgb) {
  const [c, x] = sheet(64, 64, 1)
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.1, `rgba(${rgb},0.9)`)
  g.addColorStop(0.4, `rgba(${rgb},0.16)`)
  g.addColorStop(1, `rgba(${rgb},0)`)
  x.fillStyle = g
  x.fillRect(0, 0, 64, 64)
  return c
}

export default function StageScene() {
  const ref = useRef(null)
  const tip = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const hero = canvas.closest('.hero')
    const ctx = canvas.getContext('2d')
    const still = reducedMotion()
    const dpr = Math.min(devicePixelRatio || 1, 1.5)
    const glows = [glow('255,244,225'), glow('165,215,255'), glow('170,150,255')]
    let W = 0, H = 0, top = 0, people = [], lights = [], flashes = [], notes = [HOST]
    let raf = 0, last = 0, born = 0, nextFlash = 0, cheerAt = -99, visible = true, stopNotes = () => {}, noteTimer = 0
    const mouse = { x: -999, y: -999 }

    const assignNotes = () => {
      lights.forEach((l) => (l.note = null))
      const spots = lights.filter((l) => l.free).sort((a, b) => a.x - b.x)
      const n = Math.min(notes.length, W < 700 ? 7 : 20, spots.length)
      for (let i = 0; i < n; i++) spots[Math.floor(((i + 0.5) / n) * spots.length)].note = notes[i]
    }

    const layout = () => {
      const h1 = hero.querySelector('.hero-name')
      const layer = h1.querySelector('.lit')
      const stageY = h1.offsetTop + layer.offsetTop + layer.offsetHeight + 10
      hero.style.setProperty('--stage', `${stageY}px`)
      const H0 = hero.clientHeight
      // The crowd starts a little below the stage edge, leaving room for the reflection.
      const nextTop = Math.round(Math.max(stageY + H0 * 0.075, H0 * 0.66))
      const nextW = hero.clientWidth
      if (nextTop === top && nextW === W && H === H0 - nextTop) return
      top = nextTop; W = nextW; H = Math.max(120, H0 - top)
      Object.assign(canvas.style, { top: `${top}px`, height: `${H}px` })
      canvas.width = W * dpr; canvas.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      people = []; lights = []
      ROWS.forEach((row, ri) => {
        const r = Math.max(7, Math.min(46, H0 * row.size * (W < 700 ? 0.82 : 1)))
        const bodies = Array.from({ length: 6 }, (_, i) => person(r, row, i % 3, dpr))
        const arms = [arm(r, row, 1, dpr), arm(r, row, -1, dpr)]
        const n = Math.ceil(W / (r * row.gap)) + 2
        for (let i = 0; i < n; i++) {
          const raised = Math.random() < 0.2
          people.push({
            ri, r, img: bodies[Math.floor(Math.random() * bodies.length)],
            x: (i - 0.5) * r * row.gap + rand(-r, r), y: H * row.at + rand(-r * 0.6, r * 0.6),
            arm: Math.random() < 0.5 ? arms[0] : arms[1], side: 0, lift: raised ? 1 : 0, raised,
            phase: rand(0, 6.3), speed: rand(0.5, 1.1),
          })
          people[people.length - 1].side = people[people.length - 1].arm === arms[0] ? 1 : -1
        }
      })
      const count = Math.round(W / 22)
      for (let i = 0; i < count; i++) {
        const y = rand(0.04, 0.6) * H
        lights.push({ x: rand(0, W), y, s: rand(7, 17) * (0.6 + y / H), img: glows[i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0], phase: rand(0, 6.3), speed: rand(0.6, 1.8), free: y > H * 0.1 && y < H * 0.45 })
      }
      assignNotes()
      if (still) draw(10, 0)
    }

    const flash = (t, delay = 0) => flashes.push({ x: rand(0.03, 0.97) * W, y: rand(0.12, 0.62) * H, t: t + delay, s: rand(0.7, 1.15) })

    const draw = (t, dt) => {
      ctx.clearRect(0, 0, W, H)
      const rise = still ? 1 : 1 - Math.pow(1 - Math.min(1, t / 1.8), 3)
      const cheer = Math.max(0, 1 - Math.abs(t - cheerAt - 0.9) / 1.6)
      ROWS.forEach((row, ri) => {
        for (const p of people) {
          if (p.ri !== ri) continue
          const near = Math.max(0, 1 - Math.hypot(p.x - mouse.x, p.y - mouse.y) / (p.r * 7))
          const want = p.raised || near > 0.35 || (cheer > 0.15 && Math.sin(p.phase * 3) > -0.2) ? 1 : 0
          p.lift += (want - p.lift) * Math.min(1, dt * 5)
          const bob = still ? 0 : Math.sin(t * p.speed * 1.6 + p.phase) * p.r * (0.07 + cheer * 0.22)
          const y = p.y + bob + (1 - rise) * p.r * (5 - ri)
          if (p.lift > 0.02) {
            const aw = p.r * 4, ah = p.r * 6
            const ax = p.side > 0 ? p.x + p.r * 0.5 : p.x - p.r * 0.5 - aw
            ctx.drawImage(p.arm, ax, y - p.r * 3.4 + (1 - p.lift) * p.r * 5, aw, ah)
          }
          ctx.drawImage(p.img, p.x - p.r * 3.2, y - p.r * 1.8, p.r * 6.4, p.r * 9)
        }
        // Haze between rows gives the room its depth.
        if (ri < 2) {
          const g = ctx.createLinearGradient(0, H * ROWS[ri].at, 0, H * ROWS[ri + 1].at + 30)
          g.addColorStop(0, 'rgba(90,95,130,0)')
          g.addColorStop(1, ri ? 'rgba(70,60,120,0.09)' : 'rgba(100,130,160,0.11)')
          ctx.fillStyle = g
          ctx.fillRect(0, H * ROWS[ri].at, W, H)
        }
      })

      ctx.globalCompositeOperation = 'lighter'
      let hovered = null
      for (const l of lights) {
        const dist = Math.hypot(l.x - mouse.x, l.y - mouse.y)
        const near = Math.max(0, 1 - dist / 190)
        const wave = cheer * Math.max(0, Math.sin(l.x * 0.012 - t * 6))
        const tw = still ? 0.7 : 0.45 + 0.3 * Math.sin(t * l.speed * 2 + l.phase)
        const lift = near * 8 + wave * 12
        const s = l.s * (1 + near * 0.9 + wave * 0.8) * (l.note ? 1.35 : 1)
        ctx.globalAlpha = Math.min(1, (l.note ? 0.95 : tw * 0.75) + near * 0.5 + wave) * rise
        ctx.drawImage(l.img, l.x - s, l.y - lift - s, s * 2, s * 2)
        if (l.note) {
          const on = dist < 24
          ctx.strokeStyle = on ? 'rgba(143,220,225,1)' : 'rgba(242,240,234,0.55)'
          ctx.lineWidth = 1
          ctx.beginPath(); ctx.arc(l.x, l.y - lift, on ? 13 : 8 + Math.sin(t * 2 + l.phase), 0, 6.3); ctx.stroke()
          if (on) hovered = { note: l.note, x: l.x, y: l.y - lift }
        }
      }

      // Camera flashes: small, brief and spread out, never a full-screen strobe.
      flashes = flashes.filter((f) => t - f.t < 0.45)
      for (const f of flashes) {
        const age = t - f.t
        if (age < 0) continue
        const a = Math.exp(-age * 11)
        const s = 46 * f.s
        ctx.globalAlpha = a
        ctx.drawImage(glows[0], f.x - s, f.y - s, s * 2, s * 2)
        ctx.drawImage(glows[1], f.x - s * 2.6, f.y - 3, s * 5.2, 6)
        ctx.drawImage(glows[0], f.x - 3, f.y - s * 0.9, 6, s * 1.8)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'

      const el = tip.current
      if (hovered) {
        if (el.dataset.id !== hovered.note.id) {
          el.dataset.id = hovered.note.id
          el.children[0].textContent = hovered.note.message
          el.children[1].textContent = `— ${hovered.note.name}`
        }
        const half = Math.min(135, W / 2 - 8)
        el.style.transform = `translate(${Math.max(half + 8, Math.min(W - half - 8, hovered.x))}px, ${top + hovered.y - 18}px) translate(-50%, -100%)`
      }
      el.classList.toggle('show', !!hovered)
    }

    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      if (!hero.classList.contains('landed') || !visible || document.hidden || now - last < 15) return
      const dt = Math.min(0.05, (now - (last || now)) / 1000)
      last = now
      if (!born) {
        born = now
        layout()
        for (let i = 0; i < 16; i++) flash(0, 0.35 + rand(0, 1.7)) // the welcome
        nextFlash = 3
        cheerAt = 0.3
        // Visitor notes (and Firebase) load only after the opening has played.
        noteTimer = setTimeout(() => {
          stopNotes = watchNotes((list) => { notes = [HOST, ...list.map((n) => ({ ...n, id: String(n.id) }))]; assignNotes() }, () => {})
        }, 2500)
      }
      const t = (now - born) / 1000
      if (t > nextFlash) { flash(t); nextFlash = t + rand(1.4, 3.6) }
      draw(t, dt)
    }

    const point = (e) => {
      const r = canvas.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
    }
    const press = (e) => {
      point(e)
      if (still || !born || e.target.closest('button, a')) return
      const t = (performance.now() - born) / 1000
      if (t - cheerAt < 2) return
      cheerAt = t
      for (let i = 0; i < 7; i++) flash(t, rand(0, 1))
    }
    hero.addEventListener('pointermove', point)
    hero.addEventListener('pointerdown', press)
    hero.addEventListener('hero:fit', layout)
    window.addEventListener('resize', layout)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(hero)
    layout()
    if (!still) raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(noteTimer)
      stopNotes()
      io.disconnect()
      hero.removeEventListener('pointermove', point)
      hero.removeEventListener('pointerdown', press)
      hero.removeEventListener('hero:fit', layout)
      window.removeEventListener('resize', layout)
    }
  }, [])

  return (
    <>
      <canvas ref={ref} className="stage-crowd" role="img" aria-label="An audience with phone lights and camera flashes below the stage" />
      <div ref={tip} className="stage-tip" aria-live="polite"><p /><small /></div>
    </>
  )
}
