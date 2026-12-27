import { useCallback, useEffect, useRef, useState } from 'react'
import { reducedMotion } from '../lib/scroll'

// Six loose problems that become one working, role-aware mini system as you drag.
// o = ordered slot [x,y,w,h], m = ordered slot on phones, c = chaos position [x,y,rotation]. All in %.
const PIECES = [
  { id: 'dash', note: '“dashboard by Friday pls”', o: [0, 0, 100, 18], m: [0, 0, 100, 13], c: [56, 4, 7] },
  { id: 'roles', note: '“why can everyone see everything?!”', o: [0, 21, 32, 38], m: [0, 15, 100, 14], c: [6, 10, -9] },
  { id: 'leave', note: '“who approves leave??”', o: [34, 21, 32, 38], m: [0, 31, 49, 34], c: [68, 58, -6] },
  { id: 'attend', note: '“attendance is in 3 spreadsheets”', o: [68, 21, 32, 38], m: [51, 31, 49, 34], c: [30, 66, 8] },
  { id: 'people', note: '“which team is she in again?”', o: [0, 62, 49, 38], m: [0, 67, 49, 33], c: [34, 30, 11] },
  { id: 'log', note: '“who changed this record?”', o: [51, 62, 49, 38], m: [51, 67, 49, 33], c: [4, 62, -12] },
]
const STEPS = [
  ['01', 'Listen to the mess', 'Start with what people are actually stuck on.'],
  ['02', 'Give it structure', 'Name the roles, the data and the flows.'],
  ['03', 'Make it obvious', 'Each person sees what they need, and can act.'],
]

export default function Clarity() {
  const root = useRef(null)
  const stage = useRef(null)
  const range = useRef(null)
  const goal = useRef(0)
  const value = useRef(0)
  const raf = useRef(0)
  const touched = useRef(false)
  const [step, setStep] = useState(0)
  const [clear, setClear] = useState(false)
  const [role, setRole] = useState('HR')
  const [status, setStatus] = useState('Pending')
  const [log, setLog] = useState(['Leave request received'])

  const paint = useCallback((t) => {
    stage.current.style.setProperty('--t', t.toFixed(4))
    range.current.value = Math.round(t * 100)
    range.current.style.setProperty('--p', `${t * 100}%`)
    setStep(t < 0.34 ? 0 : t < 0.8 ? 1 : 2)
    setClear(t > 0.96)
  }, [])

  // Ease toward the goal; writes a CSS variable, so React does not re-render every frame.
  const go = useCallback((to) => {
    goal.current = to
    cancelAnimationFrame(raf.current)
    const tick = () => {
      const d = goal.current - value.current
      value.current = reducedMotion() || Math.abs(d) < 0.002 ? goal.current : value.current + d * 0.11
      paint(value.current)
      if (value.current !== goal.current) raf.current = requestAnimationFrame(tick)
    }
    tick()
  }, [paint])

  // A small nudge the first time it appears, to show that it moves.
  useEffect(() => {
    let timer
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      if (reducedMotion()) return
      go(0.22)
      timer = setTimeout(() => !touched.current && go(0), 900)
    }, { threshold: 0.6 })
    io.observe(stage.current)
    return () => {
      io.disconnect()
      clearTimeout(timer)
      cancelAnimationFrame(raf.current)
    }
  }, [go])

  // While things are messy you can push the notes around.
  const drag = (e) => {
    if (value.current > 0.4) return
    const el = e.currentTarget
    const box = stage.current.getBoundingClientRect()
    const start = { x: e.clientX, y: e.clientY, cx: +el.style.getPropertyValue('--cx'), cy: +el.style.getPropertyValue('--cy') }
    el.setPointerCapture(e.pointerId)
    el.classList.add('held')
    const move = (ev) => {
      el.style.setProperty('--cx', Math.max(0, Math.min(70, start.cx + ((ev.clientX - start.x) / box.width) * 100)))
      el.style.setProperty('--cy', Math.max(0, Math.min(80, start.cy + ((ev.clientY - start.y) / box.height) * 100)))
    }
    const up = () => {
      el.classList.remove('held')
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
  }

  const act = (next) => {
    setStatus(next)
    setLog((l) => [`${role} ${next.toLowerCase()} the leave`, ...l].slice(0, 3))
  }
  const can = role !== 'Employee'
  const off = clear ? 0 : -1

  const ui = {
    dash: (
      <div className="u-dash"><b>People dashboard</b><span>Viewing as {role}</span><em>{status === 'Pending' && can ? '1 task waiting' : 'All caught up'}</em></div>
    ),
    roles: (
      <>
        <small>WHO IS LOOKING?</small>
        <div className="u-roles">
          {['Admin', 'HR', 'Employee'].map((r) => (
            <button key={r} tabIndex={off} className={role === r ? 'on' : ''} aria-pressed={role === r} onClick={() => setRole(r)}>{r}</button>
          ))}
        </div>
      </>
    ),
    leave: (
      <>
        <small>LEAVE · 2 DAYS</small>
        <b>{status}</b>
        {can ? (
          status === 'Pending'
            ? <button tabIndex={off} className="u-btn" onClick={() => act('Approved')}>Approve</button>
            : <button tabIndex={off} className="u-btn line" onClick={() => act('Pending')}>Reopen</button>
        ) : <span>Waiting for HR. You can’t approve your own.</span>}
      </>
    ),
    attend: (
      <>
        <small>{can ? 'TEAM ATTENDANCE' : 'MY ATTENDANCE'}</small>
        <div className="u-bars">{[70, 92, 84, 96, 88].map((h, i) => <i key={i} style={{ height: `${can ? h : i === 2 ? 30 : 100}%` }} />)}</div>
      </>
    ),
    people: (
      <>
        <small>{can ? 'DIRECTORY' : 'MY PROFILE'}</small>
        {(can ? [['Abdul Hamid', 'Engineering'], ['Kaokab', 'HR'], ['Kiryat', 'Design']] : [['You', 'Engineering']]).map(([n, d]) => (
          <p key={n}><b>{n}</b><span>{d}</span></p>
        ))}
      </>
    ),
    log: (
      <>
        <small>ACTIVITY</small>
        {(can ? log : ['Only Admin and HR see the log']).map((l, i) => <p key={l + i}><span>{l}</span></p>)}
      </>
    ),
  }

  return (
    <div className="clarity" ref={root}>
      <div className="cl-head">
        <div>
          <small className="kicker">HOW I THINK · DRAG IT YOURSELF</small>
          <h3>I turn <em>messy</em> into <em>clear.</em></h3>
        </div>
        <ol className="cl-steps">
          {STEPS.map(([n, t, d], i) => (
            <li key={n} className={step === i ? 'on' : ''}><small>{n}</small><b>{t}</b><span>{d}</span></li>
          ))}
        </ol>
      </div>

      <div className={`cl-stage ${clear ? 'is-clear' : ''}`} ref={stage}>
        {PIECES.map((p) => (
          <div
            key={p.id}
            className={`piece piece-${p.id}`}
            onPointerDown={drag}
            ref={(el) => {
              if (!el || el.dataset.set) return
              el.dataset.set = '1'
              const vars = { ox: p.o[0], oy: p.o[1], ow: p.o[2], oh: p.o[3], mx: p.m[0], my: p.m[1], mw: p.m[2], mh: p.m[3], cx: p.c[0], cy: p.c[1], cr: p.c[2] }
              Object.entries(vars).forEach(([k, v]) => el.style.setProperty(`--${k}`, v))
            }}
          >
            <div className="face note" aria-hidden={clear}>{p.note}</div>
            <div className="face ui" aria-hidden={!clear}>{ui[p.id]}</div>
          </div>
        ))}
      </div>

      <div className="cl-ctl">
        <span>CHAOS</span>
        <input
          ref={range} type="range" min="0" max="100" defaultValue="0" aria-label="Turn chaos into clarity"
          onChange={(e) => { touched.current = true; go(e.target.value / 100) }}
        />
        <span>CLARITY</span>
        <button className="btn solid" onClick={() => { touched.current = true; go(goal.current > 0.5 ? 0 : 1) }}>
          {step === 2 ? 'Make a mess again' : 'Sort it for me'}
        </button>
      </div>
      <p className="cl-hint" aria-live="polite">
        {clear ? 'It works now. Switch the role, approve the leave, watch the log.' : 'Drag the slider. While it’s messy, you can throw the notes around.'}
      </p>
    </div>
  )
}
