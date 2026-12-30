import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { addNote, isLive, watchNotes } from '../lib/wall'
import { ScrollTrigger } from '../lib/scroll'

const COLORS = ['#8b7cff', '#8fdce1', '#d8d6cf', '#ffc9a8']
const STARTERS = [
  { id: 's1', name: 'Abdul Hamid', message: 'This wall is yours. Say hi, leave advice, or tell me what to build next.', color: 0, host: true },
]
const tilt = (id) => ([...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) % 9) - 4

// Only mouse users can drag notes. On phones a scrolling finger was pushing them off the wall.
const canDrag = window.matchMedia('(hover: hover) and (pointer: fine)').matches

export default function Wall() {
  const root = useRef(null)
  const board = useRef(null)
  const trap = useRef('')
  const [near, setNear] = useState(false)
  const [notes, setNotes] = useState([])
  const [mine, setMine] = useState([])
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [color, setColor] = useState(1)
  const [state, setState] = useState('')

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!near) return
    return watchNotes(setNotes, () => setState('The wall couldn’t load. Check the Firebase setup.'))
  }, [near])

  // Notes change the page height, so re-measure the scroll triggers.
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 400)
    return () => clearTimeout(t)
  }, [notes.length, mine.length])

  const submit = async (e) => {
    e.preventDefault()
    const n = name.trim()
    const m = message.trim()
    if (!n || !m || trap.current) return
    let last = 0
    try { last = +localStorage.getItem('ah-wall-at') || 0 } catch { /* ignore */ }
    if (Date.now() - last < 30000) return setState('One note every 30 seconds. Nearly there.')
    setState('Sticking it up…')
    try {
      const note = await addNote({ name: n, message: m, color })
      if (note.pending) setMine((x) => [note, ...x])
      else setNotes((x) => [note, ...x.filter((y) => y.id !== note.id)])
      try { localStorage.setItem('ah-wall-at', String(Date.now())) } catch { /* ignore */ }
      setMessage('')
      setState(note.pending ? 'Thank you. It goes public once I’ve approved it.' : 'Stuck! Thanks for the note.')
    } catch {
      setState('That didn’t send. Please try again.')
    }
  }

  const all = [...mine.filter((m) => !notes.some((n) => n.id === m.id)), ...notes, ...STARTERS]

  return (
    <section id="wall" className="scene wall" data-scene="light" ref={root}>
      <div className="scene-inner">
        <div className="sec-head"><span>05 / THE VISITOR WALL</span><span>{isLive ? '● LIVE' : 'PREVIEW MODE'}</span></div>
        <div className="wall-top">
          <h2 className="big">Leave your <em>mark.</em></h2>
          <form className="wall-form" onSubmit={submit}>
            <label><span>Name</span><input value={name} maxLength={30} required onChange={(e) => setName(e.target.value)} placeholder="Who are you?" /></label>
            <label><span>Note · {140 - message.length} left</span><textarea value={message} maxLength={140} required rows={3} onChange={(e) => setMessage(e.target.value)} placeholder="Say something kind, useful or odd." /></label>
            <input className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" onChange={(e) => (trap.current = e.target.value)} />
            <div className="wall-row">
              <div className="swatches" role="group" aria-label="Note colour">
                {COLORS.map((c, i) => <button type="button" key={c} style={{ background: c }} className={color === i ? 'on' : ''} aria-label={`Colour ${i + 1}`} aria-pressed={color === i} onClick={() => setColor(i)} />)}
              </div>
              <button className="btn dark" data-cursor="Stick">Stick it up ↗</button>
            </div>
            <p className="wall-state" role="status">{state}</p>
          </form>
        </div>
        <div className="board" ref={board}>
          <AnimatePresence initial={false}>
            {all.map((n) => (
              <motion.figure
                key={n.id} className={`sticky ${n.host ? 'host' : ''}`} style={{ background: COLORS[n.color] || COLORS[2] }}
                layout={canDrag} drag={canDrag} dragConstraints={board} dragElastic={0.18} whileDrag={{ scale: 1.08, rotate: 0, zIndex: 5 }} whileHover={canDrag ? { scale: 1.03 } : undefined}
                initial={{ opacity: 0, y: -90, scale: 1.3, rotate: 0 }} animate={{ opacity: 1, y: 0, scale: 1, rotate: tilt(n.id) }} exit={{ opacity: 0, scale: 0.6 }}
                transition={{ type: 'spring', stiffness: 210, damping: 18 }} data-cursor="Drag"
              >
                <blockquote>{n.message}</blockquote>
                <figcaption>— {n.name}{n.pending && ' · awaiting approval'}</figcaption>
              </motion.figure>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
