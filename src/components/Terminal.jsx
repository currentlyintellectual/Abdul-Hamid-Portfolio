import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { terminalText, projects } from '../data/content'
import { scrollToId } from '../lib/scroll'

const COMMANDS = ['help', 'whoami', 'about', 'skills', 'projects', 'taskflow', 'experience', 'contact', 'wall', 'xray', 'clear', 'exit']
const NAV = { about: 'about', skills: 'skills', projects: 'work', experience: 'experience', contact: 'contact' }
const BOOT = [{ k: 'sys', t: 'hamid://terminal v2 — type help to explore, Tab to autocomplete, Esc to close.' }]

export default function Terminal({ open, onClose, onOpenProject, onXray }) {
  const [lines, setLines] = useState(BOOT)
  const [value, setValue] = useState('')
  const [hist, setHist] = useState([])
  const [hi, setHi] = useState(-1)
  const input = useRef(null)
  const body = useRef(null)
  const timer = useRef(null)

  const suggestions = useMemo(() => {
    const v = value.trim().toLowerCase()
    return COMMANDS.filter((c) => (v ? c.startsWith(v) && c !== v : ['help', 'projects', 'taskflow', 'contact'].includes(c)))
  }, [value])

  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 350)
    return () => clearTimeout(timer.current)
  }, [open])
  useEffect(() => {
    body.current?.scrollTo({ top: body.current.scrollHeight })
  }, [lines])

  const run = (raw) => {
    const cmd = raw.trim().toLowerCase()
    if (!cmd) return
    setHist((h) => [cmd, ...h])
    setHi(-1)
    const out = (t, go) => setLines((l) => [...l, { k: 'in', t: cmd }, { k: 'out', t, go }])
    if (cmd === 'clear') return setLines([])
    if (cmd === 'exit' || cmd === 'quit') return onClose()
    if (cmd === 'help') return out('Commands: ' + COMMANDS.filter((c) => c !== 'exit').join(' · ') + ' · exit')
    if (cmd === 'xray') {
      out('X-ray toggled. Press X any time.')
      timer.current = setTimeout(() => { onClose(); onXray() }, 700)
      return
    }
    if (cmd === 'wall') {
      out('The visitor wall: leave a note.', 'scrolling to wall…')
      timer.current = setTimeout(() => { onClose(); scrollToId('wall') }, 900)
      return
    }
    if (cmd === 'taskflow') {
      out(terminalText.taskflow, 'opening the TaskFlow case study…')
      timer.current = setTimeout(() => { onClose(); onOpenProject('taskflow') }, 1100)
      return
    }
    if (cmd === 'projects') {
      out(projects.map((p) => `${p.no} ${p.title}`).join('\n'), 'scrolling to Selected Work…')
      timer.current = setTimeout(() => { onClose(); scrollToId('work') }, 1000)
      return
    }
    if (terminalText[cmd]) {
      const dest = NAV[cmd]
      out(terminalText[cmd], dest ? `scrolling to ${dest}…` : undefined)
      if (dest) timer.current = setTimeout(() => { onClose(); scrollToId(dest) }, 1000)
      return
    }
    setLines((l) => [...l, { k: 'in', t: cmd }, { k: 'err', t: `command not found: ${cmd} — try help` }])
  }

  const onKey = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      if (suggestions[0] && value) setValue(suggestions[0])
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const n = Math.min(hist.length - 1, hi + 1)
      if (hist[n]) { setHi(n); setValue(hist[n]) }
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const n = hi - 1
      setHi(n)
      setValue(n >= 0 ? hist[n] : '')
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="term-back"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.section
            className="term" role="dialog" aria-modal="true" aria-label="Portfolio terminal"
            initial={{ opacity: 0, y: 40, scale: 0.94, rotateX: 10 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            onKeyDown={(e) => e.key === 'Escape' && onClose()}
          >
            <header>
              <div className="lights" aria-hidden="true"><i /><i /><i /></div>
              <span>hamid@portfolio — zsh</span>
              <button onClick={onClose} aria-label="Close terminal">ESC</button>
            </header>
            <div className="term-body" ref={body} onClick={() => input.current?.focus()} data-lenis-prevent>
              {lines.map((l, i) => (
                <motion.div key={i} className={`tl-${l.k}`} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}>
                  {l.k === 'in' ? <><span className="pr">❯</span> {l.t}</> : <span className="pre">{l.t}</span>}
                  {l.go && <div className="go">→ {l.go}</div>}
                </motion.div>
              ))}
              <form onSubmit={(e) => { e.preventDefault(); run(value); setValue('') }} className="term-in">
                <span className="pr">❯</span>
                <input ref={input} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKey} spellCheck="false" autoComplete="off" aria-label="Terminal command" />
              </form>
            </div>
            <footer>
              <span>TRY</span>
              {suggestions.map((s) => (<button key={s} onClick={() => { run(s); setValue(''); input.current?.focus() }}>{s}</button>))}
              <em>TAB autocomplete · ↑↓ history</em>
            </footer>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
