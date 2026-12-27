import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '../../lib/scroll'

const STAGES = ['VOICE INPUT', 'ASR', 'LLM', 'ACTION', 'TTS']
const SCENARIOS = [
  { q: 'What’s the room temperature?', intent: 'get_room_temperature', args: '{ room: "living_room" }', result: '24.5 °C', say: 'It’s currently 24.5 degrees in the living room.' },
  { q: 'How’s the weather outside?', intent: 'get_outdoor_weather', args: '{ location: "current" }', result: 'Clear · 29 °C', say: 'It’s clear and about 29 degrees outside.' },
  { q: 'Set the AC to 22 degrees.', intent: 'set_hvac', args: '{ mode: "cool", target_c: 22 }', result: 'HVAC → cooling to 22 °C', say: 'Done. I’ve set the air conditioning to 22 degrees.' },
]

export default function VoiceDemo() {
  const [sc, setSc] = useState(0)
  const [stage, setStage] = useState(-1)
  const [typed, setTyped] = useState('')
  const timers = useRef([])
  const s = SCENARIOS[sc]

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => clear, [])

  const run = () => {
    clear()
    setTyped('')
    const step = reducedMotion() ? 120 : 1000
    setStage(0)
    // stream the transcript during the ASR step
    const full = s.q
    STAGES.forEach((_, i) => timers.current.push(setTimeout(() => setStage(i), i * step)))
    for (let i = 1; i <= full.length; i++) timers.current.push(setTimeout(() => setTyped(full.slice(0, i)), step * 0.7 + (i * step * 0.9) / full.length))
    timers.current.push(setTimeout(() => setStage(5), STAGES.length * step))
  }
  const pick = (i) => { clear(); setSc(i); setStage(-1); setTyped('') }
  const done = stage >= 5
  const running = stage >= 0 && !done

  return (
    <div className="app voice">
      <div className="app-top"><span><b>◉</b> voice pipeline</span><span className="app-tag">CONCEPT SIMULATION · NO MICROPHONE OR LIVE AI CONNECTED</span></div>
      <div className="vc-body">
        <div className="vc-scn" role="group" aria-label="Choose a request">
          {SCENARIOS.map((x, i) => <button key={x.q} className={sc === i ? 'on' : ''} onClick={() => pick(i)}>{x.q}</button>)}
        </div>

        <div className="pipe" aria-label="Pipeline stages">
          {STAGES.map((n, i) => (
            <div key={n} className={`stg ${stage === i ? 'live' : ''} ${stage > i ? 'past' : ''}`}>
              <small>0{i + 1}</small><b>{n}</b>
              {i < STAGES.length - 1 && <span className="wire"><i /></span>}
            </div>
          ))}
        </div>

        <div className="wave" aria-hidden="true" data-on={stage === 0 || stage === 4}>
          {Array.from({ length: 36 }, (_, i) => <i key={i} style={{ '--d': `${(i * 53) % 400}ms`, '--h': `${20 + ((i * 37) % 70)}%` }} />)}
        </div>

        <div className="trace">
          <div><small>TRANSCRIPT (ASR)</small><p>{stage >= 1 ? typed || s.q : '—'}</p></div>
          <div><small>INTENT → FUNCTION CALL (LLM)</small><p className="mono">{stage >= 2 ? `${s.intent}(${s.args})` : '—'}</p></div>
          <div><small>ACTION RESULT</small><p className="mono">{stage >= 3 ? `${s.intent}() → ${s.result}` : '—'}</p></div>
          <div><small>SPOKEN RESPONSE (TTS)</small><p>{stage >= 4 ? s.say : '—'}</p></div>
        </div>

        <button className="run" onClick={run} disabled={running}>{running ? 'Processing…' : done ? 'Run again ↻' : 'Run pipeline ↗'}</button>
        <p className="note">Values shown are simulated. The real project streams ASR → LLM → TTS in Python with LiveKit and uses asynchronous event orchestration for low latency.</p>
      </div>
    </div>
  )
}
