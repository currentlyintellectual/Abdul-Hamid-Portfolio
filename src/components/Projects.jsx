import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/scroll'
import { projects } from '../data/content'
import Split from './Split'
import Magnetic from './Magnetic'

// Small, looping CSS mock-ups that give each panel its own visual identity.
function Mini({ id }) {
  if (id === 'taskflow')
    return (
      <div className="mini tfm">
        <aside><i /><i /><i /><i /></aside>
        <div className="cols">
          {[0, 1, 2].map((c) => (
            <div key={c}><b />{[0, 1, 2].map((r) => <span key={r} className={c === 0 && r === 0 ? 'mv' : ''} />)}</div>
          ))}
        </div>
      </div>
    )
  if (id === 'employee')
    return (
      <div className="mini emm">
        <div className="pills"><span>Admin</span><span>HR</span><span>Employee</span></div>
        <div className="kp"><i /><i /><i /></div>
        {[0, 1, 2, 3].map((r) => <div className="rw" key={r}><u /><b /><s /></div>)}
      </div>
    )
  if (id === 'voice')
    return (
      <div className="mini vcm">
        <div className="nodes">{['VOICE', 'ASR', 'LLM', 'ACTION', 'TTS'].map((n) => <span key={n}>{n}</span>)}<em /></div>
        <div className="bars">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ '--d': `${(i * 67) % 500}ms` }} />)}</div>
      </div>
    )
  return (
    <div className="mini grm">
      <div className="tiles">{['#cfd8b5', '#ecc1c1', '#e5d3b3', '#e3dca6'].map((c, i) => <span key={i} style={{ background: c, '--i': i }} />)}</div>
      <div className="bag"><i /> ₹<b /></div>
    </div>
  )
}

export default function Projects({ onOpen }) {
  const root = useRef(null)
  const pin = useRef(null)
  const track = useRef(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.wk-title .wi', {
          yPercent: 112, rotate: 3, ease: 'none', stagger: 0.1,
          scrollTrigger: { trigger: '.wk-title', start: 'top 88%', end: 'top 35%', scrub: 0.6 },
        })
      })

      // Desktop: vertical scroll drives a horizontal gallery with curved, perspective panels.
      mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
        const panels = gsap.utils.toArray('.panel')
        const devices = gsap.utils.toArray('.panel-device')
        const nums = gsap.utils.toArray('.panel-no')
        gsap.set(devices, { transformPerspective: 1300, clipPath: 'inset(0 0 100% 0)' })
        const seen = new Set()
        const bar = root.current.querySelector('.hud-bar i')
        const cur = root.current.querySelector('.hud-cur')
        const dist = () => track.current.scrollWidth - window.innerWidth

        const update = (p) => {
          const x = -p * dist()
          let nearest = 0, best = 9
          panels.forEach((el, i) => {
            const center = el.offsetLeft + el.offsetWidth / 2 + x
            const d = (center - window.innerWidth / 2) / window.innerWidth
            const a = Math.abs(d)
            gsap.set(devices[i], { rotationY: gsap.utils.clamp(-34, 34, -d * 44), z: -a * 260, scale: 1 - Math.min(a, 1) * 0.1 })
            gsap.set(nums[i], { x: d * -160 })
            if (a < best) { best = a; nearest = i }
            if (a < 0.8 && !seen.has(i)) {
              seen.add(i)
              gsap.to(devices[i], { clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'power4.out' })
            }
          })
          bar.style.transform = `scaleX(${p})`
          cur.textContent = String(nearest + 1).padStart(2, '0')
        }

        gsap.to(track.current, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: {
            trigger: pin.current, start: 'top top', end: () => '+=' + dist() * 1.05,
            pin: true, scrub: 0.7, refreshPriority: 1, invalidateOnRefresh: true, anticipatePin: 1,
            onUpdate: (self) => update(self.progress),
            onRefresh: (self) => update(self.progress),
          },
        })
        update(0)
      })

      // Mobile and tablet: a calm vertical stack with reveal-on-scroll.
      mm.add('(max-width: 899px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('.panel').forEach((p) => {
          gsap.from(p, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 88%' } })
        })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="work" className="scene work" data-scene="dark" data-cover ref={root}>
      <div className="scene-inner work-intro">
        <div className="sec-head"><span>04 / SELECTED WORK</span><span>FOUR PRODUCTS · FOUR PROBLEMS</span></div>
        <h2 className="wk-title big"><Split text={'Things I’ve\n*helped* build.'} /></h2>
        <p className="wk-note">Each project has its own interactive preview. Scroll sideways through the gallery, then open a case study to use it.</p>
      </div>

      <div className="work-pin" ref={pin}>
        <div className="work-track" ref={track}>
          {projects.map((p, i) => (
            <article className={`panel panel-${p.id}`} key={p.id} aria-labelledby={`pj-${p.id}`}>
              <span className="panel-no" aria-hidden="true">{p.no}</span>
              <div className="panel-info">
                <small className="kicker">{p.no} / 04 — {p.kind}</small>
                <h3 id={`pj-${p.id}`}>
                  {(p.short || p.title).split('\n').map((l, k) => (<span key={k}>{l}<br /></span>))}
                </h3>
                <p>{p.tagline}</p>
                <ul className="tags">{p.stack.slice(0, 4).map((s) => <li key={s}>{s}</li>)}</ul>
                <div className="panel-act">
                  <Magnetic>
                    <button className="btn solid light" onClick={() => onOpen(p.id)} data-cursor="Open">Open case study <span aria-hidden="true">↗</span></button>
                  </Magnetic>
                  <span className="status"><i />{p.status}</span>
                </div>
              </div>
              <div className="panel-device" onClick={() => onOpen(p.id)} data-cursor="View" aria-hidden="true">
                <div className="chrome"><i /><i /><i /><span>{p.id}.preview</span></div>
                <Mini id={p.id} />
              </div>
            </article>
          ))}
        </div>
        <div className="work-hud" aria-hidden="true">
          <span><b className="hud-cur">01</b> / 04</span>
          <div className="hud-bar"><i /></div>
          <span className="hud-hint">SCROLL →</span>
        </div>
      </div>
    </section>
  )
}
